import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Register } from './register';
import { UserService } from '../services/user';

describe('Register', () => {
  let fixture: ComponentFixture<Register>;
  let component: Register;
  const userServiceMock = { create: vi.fn() };
  const input = { firstname: 'Jane', lastname: 'Doe', age: 30, password: 'password1' };

  beforeEach(async () => {
    vi.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [provideRouter([]), { provide: UserService, useValue: userServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should show the form with password fields', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-user-form')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('input[formControlName="password"]')).not.toBeNull();
  });

  it('should create the account and show the login ID', async () => {
    userServiceMock.create.mockResolvedValue({ id: 7, ...input });

    await component.register(input);
    fixture.detectChanges();

    expect(userServiceMock.create).toHaveBeenCalledWith(input);
    expect(fixture.nativeElement.querySelector('.login-id').textContent).toContain('7');
    expect(fixture.nativeElement.querySelector('app-user-form')).toBeNull();
    const link = fixture.nativeElement.querySelector('a[href^="/login"]');
    expect(link.getAttribute('href')).toBe('/login?id=7');
  });

  it('should show an error and keep the form when creation fails', async () => {
    userServiceMock.create.mockRejectedValue(new Error('400'));

    await component.register(input);
    fixture.detectChanges();

    expect(component.errorMessage()).toContain('Could not create');
    expect(fixture.nativeElement.querySelector('app-user-form')).not.toBeNull();
  });
});
