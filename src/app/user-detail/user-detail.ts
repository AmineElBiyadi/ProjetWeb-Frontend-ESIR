import { Component, OnInit, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, FormGroupDirective, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { User, UserInput } from '../models/user';
import { UserForm, passwordsMatch } from '../shared/user-form/user-form';
import { Association } from '../models/association';
import { UserService } from '../services/user';
import { AssociationService } from '../services/association';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { ConfirmDialog, ConfirmDialogData } from '../shared/confirm-dialog/confirm-dialog';

@Component({
  imports: [
    RouterLink,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    UserForm,
    MatCardModule,
    MatChipsModule,
    MatIconModule,
    MatListModule,
    MatProgressBarModule,
  ],
  selector: 'app-user-detail',
  styleUrl: './user-detail.scss',
  templateUrl: './user-detail.html',
})
export class UserDetail implements OnInit {
  private readonly userService = inject(UserService);
  private readonly associationService = inject(AssociationService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  readonly id = input.required<string>();

  readonly user = signal<User | null>(null);
  readonly associations = signal<Association[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly editing = signal(false);
  readonly savingInfo = signal(false);
  readonly savingPassword = signal(false);

  readonly passwordForm = new FormGroup(
    {
      password: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(8)],
      }),
      confirmPassword: new FormControl('', { nonNullable: true }),
    },
    { validators: passwordsMatch },
  );

  async ngOnInit(): Promise<void> {
    const userId = Number(this.id());
    try {
      const [user, associations] = await Promise.all([
        this.userService.getById(userId),
        this.associationService.getByMember(userId),
      ]);
      this.user.set(user);
      this.associations.set(associations);
    } catch {
      this.errorMessage.set(`User #${this.id()} could not be found.`);
    } finally {
      this.loading.set(false);
    }
  }
  
  async updateInfo(input: UserInput): Promise<void> {
    const user = this.user();
    if (!user) return;
    this.savingInfo.set(true);
    this.errorMessage.set('');
    try {
      this.user.set(await this.userService.update(user.id, input));
      this.editing.set(false);
      this.snackBar.open('User updated', 'OK', { duration: 3000 });
    } catch {
      this.errorMessage.set('Could not update this user.');
    } finally {
      this.savingInfo.set(false);
    }
  }

  async resetPassword(formDirective: FormGroupDirective): Promise<void> {
    const user = this.user();
    if (!user) return;
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }
    this.savingPassword.set(true);
    this.errorMessage.set('');
    try {
      await this.userService.resetPassword(user.id, this.passwordForm.getRawValue().password);
      formDirective.resetForm();
      this.snackBar.open('Password changed', 'OK', { duration: 3000 });
    } catch {
      this.errorMessage.set('Could not change the password of this user.');
    } finally {
      this.savingPassword.set(false);
    }
  }

  async deleteUser(user: User): Promise<void> {
    const dialogRef = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
      data: {
        title: 'Delete user',
        message: `Delete ${user.firstname} ${user.lastname}? This cannot be undone.`,
        confirmLabel: 'Delete',
      },
    });

    const confirmed = await firstValueFrom(dialogRef.afterClosed());
    if (!confirmed) {
      return;
    }

    try {
      await this.userService.delete(user.id);
      this.snackBar.open('User deleted', 'OK', { duration: 3000 });
      this.router.navigateByUrl('/users');
    } catch (error) {
      const message = error instanceof HttpErrorResponse ? error.error?.message : undefined;
      this.errorMessage.set(typeof message === 'string' ? message : 'Could not delete this user.');
    }
  }

  roleIn(association: Association): string {
    const userId = Number(this.id());
    return association.members.find((member) => member.id === userId)?.role || 'Member';
  }
}