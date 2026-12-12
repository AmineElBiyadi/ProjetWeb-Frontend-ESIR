
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, FormRecord, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatStepperModule } from '@angular/material/stepper';
import { User } from '../models/user';
import { AssociationService } from '../services/association';
import { RoleService, RolesByUser } from '../services/role';
import { UserService } from '../services/user';

@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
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
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  /** From the URL: undefined on /associations/new, set on /associations/:id/edit. */
  readonly id = input<string>();
  readonly isEdit = computed(() => this.id() !== undefined);

  readonly roleSuggestions = ['President', 'Vice-president', 'Treasurer', 'Secretary'];

  readonly users = signal<User[]>([]);
  readonly selectedUsers = signal<User[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly errorMessage = signal('');

  /** Roles as they were when the page opened (empty when creating). */
  private initialRoles: RolesByUser = {};

  // Step 1
  readonly nameForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(100)],
    }),
  });

  // Step 2
  readonly membersForm = new FormGroup({
    memberIds: new FormControl<number[]>([], { nonNullable: true, validators: [Validators.required] }),
  });

  // Step 3: one control per selected member, the key is the user id
  readonly rolesForm = new FormRecord<FormControl<string>>({});

  constructor() {
    this.membersForm.controls.memberIds.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((ids) => this.syncRoleControls(ids));
  }

  async ngOnInit(): Promise<void> {
    try {
      this.users.set(await this.userService.getAll());

      const id = this.id();
      if (id !== undefined) {
        const association = await this.associationService.getById(Number(id));
        this.initialRoles = Object.fromEntries(
          association.members.map((member) => [member.id, member.role]),
        );
        this.nameForm.setValue({ name: association.name });
        this.membersForm.setValue({ memberIds: association.members.map((member) => member.id) });
      }
    } catch {
      this.errorMessage.set('Could not load the data needed for this form.');
    } finally {
      this.loading.set(false);
    }
  }

  /** Keeps one role field per selected member (adds new ones, removes unselected ones). */
  private syncRoleControls(ids: number[]): void {
    for (const key of Object.keys(this.rolesForm.controls)) {
      if (!ids.includes(Number(key))) {
        this.rolesForm.removeControl(key);
      }
    }
    for (const id of ids) {
      if (!this.rolesForm.contains(String(id))) {
        this.rolesForm.addControl(
          String(id),
          new FormControl(this.initialRoles[id] ?? '', { nonNullable: true }),
        );
      }
    }
    this.selectedUsers.set(this.users().filter((user) => ids.includes(user.id)));
  }

  async save(): Promise<void> {
    if (this.nameForm.invalid || this.membersForm.invalid) {
      return;
    }
    const input = {
      name: this.nameForm.getRawValue().name.trim(),
      idUsers: this.membersForm.getRawValue().memberIds,
    };
    const roles: RolesByUser = this.rolesForm.getRawValue();

    this.saving.set(true);
    this.errorMessage.set('');
    try {
      const id = this.id();
      const association =
        id !== undefined
          ? await this.associationService.update(Number(id), input)
          : await this.associationService.create(input);

      try {
        await this.roleService.sync(association.id, this.initialRoles, roles);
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

  userLabel(user: User): string {
    return `${user.firstname} ${user.lastname} (#${user.id})`;
  }
}