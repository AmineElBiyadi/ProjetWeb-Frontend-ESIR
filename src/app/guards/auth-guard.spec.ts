import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { authGuard, guestGuard } from './auth-guard';
import { TokenStorageService } from '../services/token-storage.service';

describe('auth guards', () => {
  const route = {} as ActivatedRouteSnapshot;
  const state = {} as RouterStateSnapshot;

  const run = (guard: CanActivateFn) =>
    TestBed.runInInjectionContext(() => guard(route, state));

  const urlOf = (result: unknown) =>
    TestBed.inject(Router).serializeUrl(result as UrlTree);

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  describe('authGuard', () => {
    it('should let a logged-in user through', () => {
      TestBed.inject(TokenStorageService).save('abc');
      expect(run(authGuard)).toBe(true);
    });

    it('should redirect a visitor to /login', () => {
      const result = run(authGuard);
      expect(result).toBeInstanceOf(UrlTree);
      expect(urlOf(result)).toBe('/login');
    });
  });

  describe('guestGuard', () => {
    it('should let a visitor see the login page', () => {
      expect(run(guestGuard)).toBe(true);
    });

    it('should redirect a logged-in user to /users', () => {
      TestBed.inject(TokenStorageService).save('abc');
      expect(urlOf(run(guestGuard))).toBe('/users');
    });
  });
});
