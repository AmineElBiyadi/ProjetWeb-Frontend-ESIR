import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TokenStorageService } from '../services/token-storage.service';

export const authGuard: CanActivateFn = () => {
  const tokenStorage = inject(TokenStorageService);
  const router = inject(Router);
  return tokenStorage.isLogged() ? true : router.parseUrl('/login');
};

export const guestGuard: CanActivateFn = () => {
  const tokenStorage = inject(TokenStorageService);
  const router = inject(Router);
  return tokenStorage.isLogged() ? router.parseUrl('/associations') : true;
};

export const adminGuard: CanActivateFn = () => {
  const tokenStorage = inject(TokenStorageService);
  const router = inject(Router);
  return tokenStorage.isAdmin() ? true : router.parseUrl('/associations');
};

export const userGuard: CanActivateFn = () => {
  const tokenStorage = inject(TokenStorageService);
  const router = inject(Router);
  return tokenStorage.isAdmin() ? router.parseUrl('/associations') : true;
};
