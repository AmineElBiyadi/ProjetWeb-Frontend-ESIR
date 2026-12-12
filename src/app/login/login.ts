import { Component, inject } from '@angular/core';
import { ApiHelperService } from '../services/api-helper.service';

@Component({
  imports: [],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})

export class Login {
  private readonly api = inject(ApiHelperService);

  login(): void {
    const username: string = (document.getElementById('username') as HTMLInputElement).value;
    const password: string = (document.getElementById('password') as HTMLInputElement).value;
    this.api
      .post({ endpoint: '/auth/login', data: { username, password } })
      .then((response) => console.log(response));
  }
}