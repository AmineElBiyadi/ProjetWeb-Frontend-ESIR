import { Component, OnInit, inject, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { User, UserInput } from '../models/user';
import { UserService } from '../services/user';
import { TokenStorageService } from '../services/token-storage.service';
import { UserForm, passwordsMatch } from '../shared/user-form/user-form';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    UserForm,
    
  ],
  selector: 'app-profile',
  styleUrl: './profile.scss',
  templateUrl: './profile.html',
})
export class Profile implements OnInit {
  private readonly userService = inject(UserService);
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly snackBar = inject(MatSnackBar);

  private readonly userId = this.tokenStorage.getUserId();

  readonly user = signal<User | null>(null);
  readonly loading = signal(true);
  readonly errorMessage = signal('');
  readonly savingInfo = signal(false);
  readonly savingPassword = signal(false);

  readonly passwordForm = new FormGroup(
    {
      currentPassword: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
      password: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(8)],
      }),
      confirmPassword: new FormControl('', { nonNullable: true }),
    },
    { validators: passwordsMatch },
  );

  async ngOnInit(): Promise<void> {
    if (this.userId === null) {
      this.errorMessage.set('Could not identify the logged-in user. Please log in again.');
      this.loading.set(false);
      return;
    }
    try {
      this.user.set(await this.userService.getById(this.userId));
    } catch {
      this.errorMessage.set('Could not load your profile.');
    } finally {
      this.loading.set(false);
    }
  }

  async updateInfo(input: UserInput): Promise<void> {
    if (this.userId === null) return;
    this.savingInfo.set(true);
    this.errorMessage.set('');
    try {
      this.user.set(await this.userService.update(this.userId, input));
      this.snackBar.open('Profile updated', 'OK', { duration: 3000 });
    } catch {
      this.errorMessage.set('Could not update your profile.');
    } finally {
      this.savingInfo.set(false);
    }
  }

    async changePassword(formDirective: FormGroupDirective): Promise<void> {
    if (this.userId === null) return;
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }
    this.savingPassword.set(true);
    this.errorMessage.set('');
    try {
      const { currentPassword, password } = this.passwordForm.getRawValue();
      await this.userService.updatePassword(this.userId, currentPassword, password);
      formDirective.resetForm();
      this.snackBar.open('Password changed', 'OK', { duration: 3000 });
    } catch (error) {
      this.errorMessage.set(
        error instanceof HttpErrorResponse && error.status === 403
          ? 'Your current password is incorrect.'
          : 'Could not change your password.',
      );
    } finally {
      this.savingPassword.set(false);
    }
  }
}