import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { ApiHelperService } from './services/api-helper.service';
import { TokenStorageService } from './services/token-storage.service';
import { adminToken, userToken } from './testing/fake-jwt';

describe('App routes', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        {
          provide: ApiHelperService,
          useValue: { get: vi.fn().mockResolvedValue({ id: 3, firstname: 'John', lastname: 'Doe', age: 30 }) },
        },
      ],
    });
  });

  async function navigate(url: string): Promise<string> {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    return TestBed.inject(Router).url;
  }

  it('should send a visitor from /associations to /login', async () => {
    expect(await navigate('/associations')).toBe('/login');
  });

  it('should send a logged-in user from /login to /associations', async () => {
    TestBed.inject(TokenStorageService).save(userToken(3));
    expect(await navigate('/login')).toBe('/associations');
  });

  it('should open /associations by default', async () => {
    TestBed.inject(TokenStorageService).save(userToken(3));
    expect(await navigate('/')).toBe('/associations');
  });

  it('should keep a user out of /users', async () => {
    TestBed.inject(TokenStorageService).save(userToken(3));
    expect(await navigate('/users')).toBe('/associations');
  });

  it('should open /users for an administrator', async () => {
    TestBed.inject(TokenStorageService).save(adminToken());
    expect(await navigate('/users')).toBe('/users');
  });

  it('should keep an administrator out of /profile', async () => {
    TestBed.inject(TokenStorageService).save(adminToken());
    expect(await navigate('/profile')).toBe('/associations');
  });

  it('should keep an administrator out of /associations/new', async () => {
    TestBed.inject(TokenStorageService).save(adminToken());
    expect(await navigate('/associations/new')).toBe('/associations');
  });

  it('should let a visitor open /register', async () => {
    expect(await navigate('/register')).toBe('/register');
  });

  it('should send a logged-in user from /register to /associations', async () => {
    TestBed.inject(TokenStorageService).save(userToken(3));
    expect(await navigate('/register')).toBe('/associations');
  });

  it('should redirect unknown URLs', async () => {
    expect(await navigate('/does-not-exist')).toBe('/login');
  });

  it('should open the create page for /users/new, not the detail page', async () => {
    TestBed.inject(TokenStorageService).save(adminToken());
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/users/new');
    harness.detectChanges();

    const page = harness.routeNativeElement as HTMLElement;
    expect(page.querySelector('app-user-create')).not.toBeNull();
    expect(page.querySelector('app-user-detail')).toBeNull();
  });

  it('should open the form for /associations/new, not the detail page', async () => {
    TestBed.inject(TokenStorageService).save(userToken(3));
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/associations/new');
    harness.detectChanges();

    const page = harness.routeNativeElement as HTMLElement;
    expect(page.querySelector('app-association-form')).not.toBeNull();
    expect(page.querySelector('app-association-detail')).toBeNull();
  });
});
