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

  function fillForm(username: string, password: string): void {
    const element = fixture.nativeElement as HTMLElement;
    (element.querySelector('#username') as HTMLInputElement).value = username;
    (element.querySelector('#password') as HTMLInputElement).value = password;
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should POST credentials to /auth/login when clicking Login', () => {
    fillForm('1', 'secret');
    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();

    expect(apiMock.post).toHaveBeenCalledWith({
      endpoint: '/auth/login',
      data: { username: '1', password: 'secret' },
    });
  });

  it('should save the token and go to /users on success', async () => {
    fillForm('1', 'secret');
    await component.login();

    expect(tokenStorageMock.save).toHaveBeenCalledWith('fake-token');
    expect(router.navigateByUrl).toHaveBeenCalledWith('/users');
  });

  it('should show an error message on failure', async () => {
    apiMock.post.mockRejectedValue(new Error('401'));
    fillForm('1', 'wrong');
    await component.login();
    fixture.detectChanges();

    expect(tokenStorageMock.save).not.toHaveBeenCalled();
    expect(router.navigateByUrl).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('.error')?.textContent).toContain('Incorrect');
  });
});