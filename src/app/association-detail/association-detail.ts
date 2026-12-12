import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { firstValueFrom } from 'rxjs';
import { Association, Member, Minute } from '../models/association';
import { AssociationService } from '../services/association';
import { MinuteService } from '../services/minute';
import { TokenStorageService } from '../services/token-storage.service';
import { ConfirmDialog, ConfirmDialogData } from '../shared/confirm-dialog/confirm-dialog';
import { MinuteDraft, MinuteForm } from '../minute-form/minute-form';

@Component({
  imports: [
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatProgressBarModule,
    MatSelectModule,
    MatTableModule,
    MinuteForm,
  ],
  selector: 'app-association-detail',
  styleUrl: './association-detail.scss',
  templateUrl: './association-detail.html',
})
export class AssociationDetail implements OnInit {
  private readonly associationService = inject(AssociationService);
  private readonly minuteService = inject(MinuteService);
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  readonly id = input.required<string>();

  readonly isAdmin = this.tokenStorage.isAdmin();
  readonly userId = this.tokenStorage.getUserId();
  readonly association = signal<Association | null>(null);
  readonly minutes = signal<Minute[]>([]);
  readonly loading = signal(true);
  readonly busy = signal(false);
  readonly errorMessage = signal('');
  readonly newPresidentId = signal<number | null>(null);
  readonly showMinuteForm = signal(false);
  readonly savingMinute = signal(false);
  readonly minuteError = signal('');
  readonly memberColumns = ['name', 'firstname', 'age', 'role'];

  readonly isPresident = computed(
    () => this.userId !== null && this.association()?.owner?.id === this.userId,
  );
  readonly isMember = computed(
    () => this.userId !== null && !!this.association()?.members.some((member) => member.id === this.userId),
  );
  readonly canManage = computed(() => this.isAdmin || this.isPresident());
  readonly canSeeMinutes = computed(() => this.isAdmin || this.isMember());
  readonly otherMembers = computed(() =>
    (this.association()?.members ?? []).filter((member) => member.id !== this.association()?.owner?.id),
  );
  readonly sortedMembers = computed(() =>
    [...(this.association()?.members ?? [])].sort(
      (a, b) => this.rank(a) - this.rank(b) || a.name.localeCompare(b.name),
    ),
  );

  async ngOnInit(): Promise<void> {
    try {
      this.association.set(await this.associationService.getById(Number(this.id())));
      await this.loadMinutes();
    } catch {
      this.errorMessage.set(`Association #${this.id()} could not be found.`);
    } finally {
      this.loading.set(false);
    }
  }

  async join(association: Association): Promise<void> {
    await this.run(async () => {
      this.association.set(await this.associationService.join(association.id));
      await this.loadMinutes();
      this.snackBar.open(`You joined ${association.name}`, 'OK', { duration: 3000 });
    }, 'Could not join this association.');
  }

  async leave(association: Association): Promise<void> {
    if (
      !(await this.confirm({
        title: 'Leave association',
        message: `Leave "${association.name}"? You will lose your role in it.`,
        confirmLabel: 'Leave',
      }))
    ) {
      return;
    }
    await this.run(async () => {
      this.association.set(await this.associationService.leave(association.id));
      this.minutes.set([]);
      this.snackBar.open(`You left ${association.name}`, 'OK', { duration: 3000 });
    }, 'Could not leave this association.');
  }

  async transferPresidency(association: Association): Promise<void> {
    const newPresident = association.members.find((member) => member.id === this.newPresidentId());
    if (!newPresident) {
      return;
    }
    if (
      !(await this.confirm({
        title: 'Transfer the presidency',
        message: `Make ${newPresident.firstname} ${newPresident.name} the president of "${association.name}"?`
          + (this.isPresident() ? ' You will stay a simple member and will no longer be able to manage it.' : ''),
        confirmLabel: 'Transfer',
      }))
    ) {
      return;
    }
    await this.run(async () => {
      this.association.set(await this.associationService.transferOwnership(association.id, newPresident.id));
      this.newPresidentId.set(null);
      this.snackBar.open(`${newPresident.firstname} ${newPresident.name} is now president`, 'OK', {
        duration: 3000,
      });
    }, 'Could not transfer the presidency.');
  }

  async deleteAssociation(association: Association): Promise<void> {
    if (
      !(await this.confirm({
        title: 'Delete association',
        message: `Delete "${association.name}"? Its roles and minutes will be deleted too. This cannot be undone.`,
        confirmLabel: 'Delete',
      }))
    ) {
      return;
    }
    await this.run(async () => {
      await this.associationService.delete(association.id);
      this.snackBar.open('Association deleted', 'OK', { duration: 3000 });
      this.router.navigateByUrl('/associations');
    }, 'Could not delete this association.');
  }

  async addMinute(association: Association, draft: MinuteDraft): Promise<void> {
    this.savingMinute.set(true);
    this.minuteError.set('');
    try {
      await this.minuteService.create({ ...draft, idAssociation: association.id });
      await this.loadMinutes();
      this.closeMinuteForm();
      this.snackBar.open('Minute added', 'OK', { duration: 3000 });
    } catch (error) {
      this.minuteError.set(this.messageOf(error, 'Could not add this minute.'));
    } finally {
      this.savingMinute.set(false);
    }
  }

  closeMinuteForm(): void {
    this.showMinuteForm.set(false);
    this.minuteError.set('');
  }

  private async loadMinutes(): Promise<void> {
    const association = this.association();
    this.minutes.set(
      association && this.canSeeMinutes() ? await this.associationService.getMinutes(association.id) : [],
    );
  }

  private async confirm(data: ConfirmDialogData): Promise<boolean> {
    const dialogRef = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, { data });
    return !!(await firstValueFrom(dialogRef.afterClosed()));
  }

  private async run(action: () => Promise<void>, fallbackMessage: string): Promise<void> {
    this.busy.set(true);
    this.errorMessage.set('');
    try {
      await action();
    } catch (error) {
      this.errorMessage.set(this.messageOf(error, fallbackMessage));
    } finally {
      this.busy.set(false);
    }
  }

  /** The backend message ("Only the president…", validation errors…) or the fallback. */
  private messageOf(error: unknown, fallback: string): string {
    const message = error instanceof HttpErrorResponse ? error.error?.message : undefined;
    if (Array.isArray(message)) {
      return message.join(' ');
    }
    return typeof message === 'string' ? message : fallback;
  }

  private rank(member: Member): number {
    if (member.id === this.association()?.owner?.id) {
      return 0;
    }
    return member.role ? 1 : 2;
  }
}
