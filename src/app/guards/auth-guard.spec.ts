import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  CanActivateFn,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { adminGuard, authGuard, guestGuard, userGuard } from './auth-guard';
import { adminToken, userToken } from '../testing/fake-jwt';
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

    it('should redirect a logged-in user to /associations', () => {
      TestBed.inject(TokenStorageService).save('abc');
      expect(urlOf(run(guestGuard))).toBe('/associations');
    });
  });

  describe('adminGuard', () => {
    it('should let an administrator through', () => {
      TestBed.inject(TokenStorageService).save(adminToken());
      expect(run(adminGuard)).toBe(true);
    });

    it('should send a user back to /associations', () => {
      TestBed.inject(TokenStorageService).save(userToken(3));
      expect(urlOf(run(adminGuard))).toBe('/associations');
    });
  });

  describe('userGuard', () => {
    it('should let a user through', () => {
      TestBed.inject(TokenStorageService).save(userToken(3));
      expect(run(userGuard)).toBe(true);
    });

    it('should send an administrator back to /associations', () => {
      TestBed.inject(TokenStorageService).save(adminToken());
      expect(urlOf(run(userGuard))).toBe('/associations');
    });
  });
});
