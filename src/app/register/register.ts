import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { User, UserInput } from '../models/user';
import { UserService } from '../services/user';
import { UserForm } from '../shared/user-form/user-form';

@Component({
  imports: [RouterLink, MatButtonModule, MatCardModule, MatIconModule, UserForm],
  selector: 'app-register',
  styleUrl: './register.scss',
  templateUrl: './register.html',
})
export class Register {
  private readonly userService = inject(UserService);

  readonly saving = signal(false);
  readonly errorMessage = signal('');
  readonly createdUser = signal<User | null>(null);

  async register(input: UserInput): Promise<void> {
    this.saving.set(true);
    this.errorMessage.set('');
    try {
      this.createdUser.set(await this.userService.create(input));
    } catch {
      this.errorMessage.set('Could not create your account. Please try again.');
    } finally {
      this.saving.set(false);
    }
  }
}
