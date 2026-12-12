import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { ApiHelperService } from './services/api-helper.service';
import { TokenStorageService } from './services/token-storage.service';

describe('App routes', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        { provide: ApiHelperService, useValue: { get: vi.fn().mockResolvedValue([]) } },
      ],
    });
  });

  async function navigate(url: string): Promise<string> {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    return TestBed.inject(Router).url;
  }

  it('should send a visitor from /users to /login', async () => {
    expect(await navigate('/users')).toBe('/login');
  });

  it('should send a logged-in user from /login to /users', async () => {
    TestBed.inject(TokenStorageService).save('abc');
    expect(await navigate('/login')).toBe('/users');
  });

  it('should open /users for a logged-in user', async () => {
    TestBed.inject(TokenStorageService).save('abc');
    expect(await navigate('/users')).toBe('/users');
  });

  it('should redirect unknown URLs', async () => {
    expect(await navigate('/does-not-exist')).toBe('/login');
  });
});