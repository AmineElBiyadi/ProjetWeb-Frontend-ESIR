import { TestBed } from '@angular/core/testing';
import { TokenStorageService } from './token-storage.service';

describe('TokenStorageService', () => {
  let service: TokenStorageService;

  beforeEach(() => {
    localStorage.clear();
    service = TestBed.inject(TokenStorageService);
  });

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
});