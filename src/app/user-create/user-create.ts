import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UserInput } from '../models/user';
import { UserService } from '../services/user';
import { UserForm } from '../shared/user-form/user-form';

@Component({
  imports: [RouterLink, MatButtonModule, MatCardModule, MatIconModule, UserForm],
  selector: 'app-user-create',
  styleUrl: './user-create.scss',
  templateUrl: './user-create.html',
})
export class UserCreate {
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly saving = signal(false);
  readonly errorMessage = signal('');

  async create(input: UserInput): Promise<void> {
    this.saving.set(true);
    this.errorMessage.set('');
    try {
      const user = await this.userService.create(input);
      this.snackBar.open(`User #${user.id} created`, 'OK', { duration: 4000 });
      this.router.navigate(['/users', user.id]);
    } catch {
      this.errorMessage.set('Could not create the user. Please try again.');
    } finally {
      this.saving.set(false);
    }
  }
}