import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ApiHelperService } from '../services/api-helper.service';
import { TokenStorageService } from '../services/token-storage.service';

@Component({
  imports: [],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})

export class Login {
  private readonly api = inject(ApiHelperService);
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly router = inject(Router);

  readonly errorMessage = signal('');
  async login(): Promise<void> {
    const username: string = (document.getElementById('username') as HTMLInputElement).value;
    const password: string = (document.getElementById('password') as HTMLInputElement).value;
    this.errorMessage.set('');

    try {
      const response = await this.api.post({ endpoint: '/auth/login', data: { username, password } });
      this.tokenStorage.save(response.access_token);
      this.router.navigateByUrl('/users');
    } catch {
      this.errorMessage.set('Incorrect username or password.');
    }
  }
}