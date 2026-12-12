import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Login } from './login';
import { ApiHelperService } from '../services/api-helper.service';
import { TokenStorageService } from '../services/token-storage.service';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let router: Router;

  const apiMock = { post: vi.fn() };
  const tokenStorageMock = { save: vi.fn() };

  beforeEach(async () => {
    vi.clearAllMocks();
    apiMock.post.mockResolvedValue({ access_token: 'fake-token' });

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideRouter([]),
        { provide: ApiHelperService, useValue: apiMock },
        { provide: TokenStorageService, useValue: tokenStorageMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('validation', () => {
    it('should be invalid when empty', () => {
      expect(component.form.invalid).toBe(true);
    });

    it('should reject a non-numeric user id', () => {
      component.form.controls.username.setValue('abc');
      expect(component.form.controls.username.hasError('pattern')).toBe(true);
    });

    it('should not call the API when the form is invalid', async () => {
      await component.login();
      expect(apiMock.post).not.toHaveBeenCalled();
      expect(component.form.controls.username.touched).toBe(true);
    });

    it('should show error messages after submitting an empty form', async () => {
      const form = (fixture.nativeElement as HTMLElement).querySelector('form')!;
      form.dispatchEvent(new Event('submit'));
      await fixture.whenStable();
      fixture.detectChanges();

      const errors = (fixture.nativeElement as HTMLElement).querySelectorAll('mat-error');
      expect(errors.length).toBe(2);
    });
  });

  describe('submission', () => {
    beforeEach(() => {
      component.form.setValue({ username: '1', password: 'secret' });
    });

    it('should POST credentials to /auth/login', async () => {
      await component.login();
      expect(apiMock.post).toHaveBeenCalledWith({
        endpoint: '/auth/login',
        data: { username: '1', password: 'secret' },
      });
    });

    it('should save the token and go to /associations on success', async () => {
      await component.login();
      expect(tokenStorageMock.save).toHaveBeenCalledWith('fake-token');
      expect(router.navigateByUrl).toHaveBeenCalledWith('/associations');
      expect(component.loading()).toBe(false);
    });

    it('should show an error message on failure', async () => {
      apiMock.post.mockRejectedValue(new Error('401'));
      await component.login();
      fixture.detectChanges();

      expect(tokenStorageMock.save).not.toHaveBeenCalled();
      expect(router.navigateByUrl).not.toHaveBeenCalled();
      expect(component.loading()).toBe(false);
      expect((fixture.nativeElement as HTMLElement).querySelector('.error')?.textContent).toContain(
        'Incorrect',
      );
    });
  });

  describe('administrator mode', () => {
    beforeEach(() => {
      component.toggleAdminMode();
      fixture.detectChanges();
    });

    it('should accept a text login and hide the registration link', () => {
      component.form.setValue({ username: 'admin', password: 'secret' });
      expect(component.form.valid).toBe(true);
      expect((fixture.nativeElement as HTMLElement).querySelector('a[href="/register"]')).toBeNull();
    });

    it('should POST to /auth/admin/login and go to /users', async () => {
      component.form.setValue({ username: 'admin', password: 'secret' });
      await component.login();

      expect(apiMock.post).toHaveBeenCalledWith({
        endpoint: '/auth/admin/login',
        data: { username: 'admin', password: 'secret' },
      });
      expect(router.navigateByUrl).toHaveBeenCalledWith('/users');
    });

    it('should go back to member mode', () => {
      component.toggleAdminMode();
      component.form.setValue({ username: 'admin', password: 'secret' });
      expect(component.form.controls.username.hasError('pattern')).toBe(true);
    });
  });

  it('should toggle password visibility', () => {
    const element = fixture.nativeElement as HTMLElement;
    const input = element.querySelector('input[formControlName="password"]') as HTMLInputElement;
    expect(input.type).toBe('password');

    (element.querySelector('button[mat-icon-button]') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(input.type).toBe('text');
  });

  it('should pre-fill the user ID from the ?id query parameter', async () => {
    const prefilled = TestBed.createComponent(Login);
    prefilled.componentRef.setInput('id', '7');
    await prefilled.whenStable();
    expect(prefilled.componentInstance.form.controls.username.value).toBe('7');
  });

  it('should link to the registration page', () => {
    fixture.detectChanges();
    const link = (fixture.nativeElement as HTMLElement).querySelector('a[href="/register"]');
    expect(link).not.toBeNull();
  });
});