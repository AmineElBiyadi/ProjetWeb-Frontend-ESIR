import { TestBed } from '@angular/core/testing';
import { Router, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { ApiHelperService } from './services/api-helper.service';
import { TokenStorageService } from './services/token-storage.service';
import { UserCreate } from './user-create/user-create';


describe('App routes', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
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

  it('should let a visitor open /register', async () => {
    expect(await navigate('/register')).toBe('/register');
  });

  it('should send a logged-in user from /register to /users', async () => {
    TestBed.inject(TokenStorageService).save('abc');
    expect(await navigate('/register')).toBe('/users');
  });

  it('should redirect unknown URLs', async () => {
    expect(await navigate('/does-not-exist')).toBe('/login');
  });

  it('should open the create page for /users/new, not the detail page', async () => {
    TestBed.inject(TokenStorageService).save('abc');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/users/new');
    harness.detectChanges();

    const page = harness.routeNativeElement as HTMLElement;
    expect(page.querySelector('app-user-create')).not.toBeNull();
    expect(page.querySelector('app-user-detail')).toBeNull();
  });

  it('should open the form for /associations/new, not the detail page', async () => {
    TestBed.inject(TokenStorageService).save('abc');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/associations/new');
    harness.detectChanges();

    const page = harness.routeNativeElement as HTMLElement;
    expect(page.querySelector('app-association-form')).not.toBeNull();
    expect(page.querySelector('app-association-detail')).toBeNull();
  });
});