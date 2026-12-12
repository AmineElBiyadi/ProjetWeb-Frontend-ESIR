import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TokenStorageService } from '../services/token-storage.service';

@Component({
  imports: [RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule, MatIconModule],
  selector: 'app-nav',
  styleUrl: './nav.scss',
  templateUrl: './nav.html',
})
export class Nav {
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly router = inject(Router);

  readonly isAdmin = this.tokenStorage.isAdmin();

  logout(): void {
    this.tokenStorage.clear();
    this.router.navigateByUrl('/login');
  }
}
