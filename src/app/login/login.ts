import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { ApiHelperService } from '../services/api-helper.service';
import { TokenStorageService } from '../services/token-storage.service';

@Component({
  imports: [
    RouterLink,
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
  ],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login implements OnInit {
  private readonly api = inject(ApiHelperService);
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly router = inject(Router);

  readonly id = input<string>();

  readonly form = new FormGroup({
    username: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^\d+$/)],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  readonly errorMessage = signal('');
  readonly loading = signal(false);
  readonly hidePassword = signal(true);
  readonly adminMode = signal(false);

  ngOnInit(): void {
    const id = this.id();
    if (id) {
      this.form.controls.username.setValue(id);
    }
  }

  toggleAdminMode(): void {
    const adminMode = !this.adminMode();
    const username = this.form.controls.username;
    this.adminMode.set(adminMode);
    this.errorMessage.set('');
    username.setValidators(
      adminMode ? [Validators.required] : [Validators.required, Validators.pattern(/^\d+$/)],
    );
    username.setValue('');
    this.form.controls.password.setValue('');
    this.form.markAsUntouched();
  }

  async login(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { username, password } = this.form.getRawValue();
    this.errorMessage.set('');
    this.loading.set(true);

    try {
      const endpoint = this.adminMode() ? '/auth/admin/login' : '/auth/login';
      const response = await this.api.post({ endpoint, data: { username, password } });
      this.tokenStorage.save(response.access_token);
      this.router.navigateByUrl(this.adminMode() ? '/users' : '/associations');
    } catch {
      this.errorMessage.set(
        this.adminMode() ? 'Incorrect administrator login or password.' : 'Incorrect user ID or password.',
      );
    } finally {
      this.loading.set(false);
    }
  }
}