import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, FormRecord, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatStepperModule } from '@angular/material/stepper';
import { UserSummary } from '../models/user';
import { AssociationService } from '../services/association';
import { RoleService, RolesByUser } from '../services/role';
import { UserService } from '../services/user';
import { TokenStorageService } from '../services/token-storage.service';

@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatListModule,
    MatProgressBarModule,
    MatStepperModule,
  ],
  selector: 'app-association-form',
  styleUrl: './association-form.scss',
  templateUrl: './association-form.html',
})
export class AssociationForm implements OnInit {
  private readonly associationService = inject(AssociationService);
  private readonly userService = inject(UserService);
  private readonly roleService = inject(RoleService);
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly id = input<string>();
  readonly isEdit = computed(() => this.id() !== undefined);

  readonly roleSuggestions = ['Vice-president', 'Treasurer', 'Secretary'];
  readonly presidentId = signal<number | null>(null);
  readonly selectedUsers = signal<UserSummary[]>([]);
  readonly results = signal<UserSummary[]>([]);
  readonly searched = signal(false);
  readonly searching = signal(false);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly forbidden = signal(false);
  readonly errorMessage = signal('');

  readonly searchResults = computed(() =>
    this.results().filter((user) => !this.selectedUsers().some((selected) => selected.id === user.id)),
  );
  readonly roleMembers = computed(() =>
    this.selectedUsers().filter((user) => user.id !== this.presidentId()),
  );

  private readonly knownUsers = new Map<number, UserSummary>();
  private initialRoles: RolesByUser = {};

  readonly nameForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
  });

  readonly membersForm = new FormGroup({
    memberIds: new FormControl<number[]>([], { nonNullable: true }),
  });

  readonly searchControl = new FormControl('', { nonNullable: true });

  readonly searchForm = new FormGroup({ query: this.searchControl });

  readonly rolesForm = new FormRecord<FormControl<string>>({});

  constructor() {
    this.membersForm.controls.memberIds.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((ids) => this.syncRoleControls(ids));
  }

  async ngOnInit(): Promise<void> {
    try {
      const id = this.id();
      if (id === undefined) {
        await this.prepareCreation();
      } else {
        await this.prepareEdition(Number(id));
      }
    } catch {
      this.errorMessage.set('Could not load the data needed for this form.');
    } finally {
      this.loading.set(false);
    }
  }

  async search(): Promise<void> {
    const query = this.searchControl.value.trim();
    if (!query) {
      return;
    }
    this.searching.set(true);
    try {
      this.results.set(await this.userService.search(query));
      this.searched.set(true);
    } catch {
      this.errorMessage.set('Could not search users. Please try again.');
    } finally {
      this.searching.set(false);
    }
  }

  addMember(user: UserSummary): void {
    this.knownUsers.set(user.id, user);
    this.membersForm.controls.memberIds.setValue([...this.membersForm.controls.memberIds.value, user.id]);
  }

  removeMember(user: UserSummary): void {
    if (user.id === this.presidentId()) {
      return;
    }
    this.membersForm.controls.memberIds.setValue(
      this.membersForm.controls.memberIds.value.filter((id) => id !== user.id),
    );
  }

  async save(): Promise<void> {
    if (this.nameForm.invalid) {
      return;
    }
    const memberIds = this.membersForm.getRawValue().memberIds;
    const input = { name: this.nameForm.getRawValue().name.trim(), idUsers: memberIds };
    const before: RolesByUser = Object.fromEntries(
      Object.entries(this.initialRoles).filter(([userId]) => memberIds.includes(Number(userId))),
    );
    const after: RolesByUser = this.rolesForm.getRawValue();

    this.saving.set(true);
    this.errorMessage.set('');
    try {
      const id = this.id();
      const association =
        id !== undefined
          ? await this.associationService.update(Number(id), input)
          : await this.associationService.create(input);
      try {
        await this.roleService.sync(association.id, before, after);
      } catch {
        this.snackBar.open('Association saved, but some roles could not be updated.', 'OK');
        this.router.navigate(['/associations', association.id]);
        return;
      }
      this.snackBar.open(this.isEdit() ? 'Association updated' : 'Association created', 'OK', {
        duration: 3000,
      });
      this.router.navigate(['/associations', association.id]);
    } catch {
      this.errorMessage.set('Could not save the association. Please try again.');
    } finally {
      this.saving.set(false);
    }
  }

  userLabel(user: UserSummary): string {
    return `${user.firstname} ${user.lastname} (#${user.id})`;
  }

  private async prepareCreation(): Promise<void> {
    const userId = this.tokenStorage.getUserId();
    if (userId === null) {
      this.forbidden.set(true);
      return;
    }
    const me = await this.userService.getById(userId);
    this.presidentId.set(me.id);
    this.addMember({ id: me.id, firstname: me.firstname, lastname: me.lastname });
  }

  private async prepareEdition(id: number): Promise<void> {
    const association = await this.associationService.getById(id);
    const userId = this.tokenStorage.getUserId();
    if (!this.tokenStorage.isAdmin() && association.owner?.id !== userId) {
      this.forbidden.set(true);
      return;
    }
    this.presidentId.set(association.owner?.id ?? null);
    this.initialRoles = Object.fromEntries(
      association.members
        .filter((member) => member.id !== association.owner?.id && member.role)
        .map((member) => [member.id, member.role]),
    );
    for (const member of association.members) {
      this.knownUsers.set(member.id, { id: member.id, firstname: member.firstname, lastname: member.name });
    }
    this.nameForm.setValue({ name: association.name });
    this.membersForm.setValue({ memberIds: association.members.map((member) => member.id) });
  }

  private syncRoleControls(ids: number[]): void {
    const roleIds = ids.filter((id) => id !== this.presidentId());
    for (const key of Object.keys(this.rolesForm.controls)) {
      if (!roleIds.includes(Number(key))) {
        this.rolesForm.removeControl(key);
      }
    }
    for (const id of roleIds) {
      if (!this.rolesForm.contains(String(id))) {
        this.rolesForm.addControl(
          String(id),
          new FormControl(this.initialRoles[id] ?? '', { nonNullable: true }),
        );
      }
    }
    this.selectedUsers.set(
      ids.map((id) => this.knownUsers.get(id)).filter((user): user is UserSummary => !!user),
    );
  }
}
