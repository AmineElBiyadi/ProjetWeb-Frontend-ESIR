import { TestBed } from '@angular/core/testing';
import { TokenStorageService } from './token-storage.service';

describe('TokenStorageService', () => {
  let service: TokenStorageService;

  beforeEach(() => {
    localStorage.clear();
    service = TestBed.inject(TokenStorageService);
  });

  function fakeJwt(payload: object): string {
    return `header.${btoa(JSON.stringify(payload))}.signature`;
  }

  it('should not be logged in by default', () => {
    expect(service.isLogged()).toBe(false);
    expect(service.getToken()).toBe('');
  });

  it('should save the token and be logged in', () => {
    service.save('abc');
    expect(service.getToken()).toBe('abc');
    expect(service.isLogged()).toBe(true);
  });

  it('should forget everything after clear()', () => {
    service.save('abc');
    service.clear();
    expect(service.isLogged()).toBe(false);
    expect(service.getToken()).toBe('');
  });

  it('getUserId should read the id from the JWT payload', () => {
    service.save(fakeJwt({ username: 3 }));
    expect(service.getUserId()).toBe(3);
  });

  it('isAdmin should be true only for an administrator token', () => {
    service.save(fakeJwt({ username: 1, role: 'admin' }));
    expect(service.isAdmin()).toBe(true);
    expect(service.getUserId()).toBeNull();

    service.save(fakeJwt({ username: 1, role: 'user' }));
    expect(service.isAdmin()).toBe(false);
    expect(service.getUserId()).toBe(1);
  });

  it('getUserId should return null when not logged in', () => {
    expect(service.getUserId()).toBeNull();
  });

  it('getUserId should return null for a malformed token', () => {
    service.save('not-a-jwt');
    expect(service.getUserId()).toBeNull();
  });
});