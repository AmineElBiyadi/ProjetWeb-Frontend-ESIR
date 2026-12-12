import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroupDirective } from '@angular/forms';
import { Profile } from './profile';
import { UserService } from '../services/user';
import { TokenStorageService } from '../services/token-storage.service';
import { HttpErrorResponse } from '@angular/common/http';

describe('Profile', () => {
  let fixture: ComponentFixture<Profile>;
  let component: Profile;

  const me = { id: 4, firstname: 'Jane', lastname: 'Doe', age: 30 };
  const userServiceMock = { getById: vi.fn(), update: vi.fn(), updatePassword: vi.fn() };
  const tokenStorageMock = { getUserId: vi.fn() };

  async function setup(): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [Profile],
      providers: [
        { provide: UserService, useValue: userServiceMock },
        { provide: TokenStorageService, useValue: tokenStorageMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Profile);
    component = fixture.componentInstance;
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(() => {
    vi.clearAllMocks();
    tokenStorageMock.getUserId.mockReturnValue(4);
    userServiceMock.getById.mockResolvedValue(me);
  });

  it('should load the logged-in user from the id in the token', async () => {
    await setup();
    expect(userServiceMock.getById).toHaveBeenCalledWith(4);
    expect(fixture.nativeElement.textContent).toContain('Jane Doe');
  });

  it('should pre-fill the user form', async () => {
    await setup();
    const input = fixture.nativeElement.querySelector('input[formControlName="firstname"]');
    expect(input.value).toBe('Jane');
  });

  it('should show an error when no user id is in the token', async () => {
    tokenStorageMock.getUserId.mockReturnValue(null);
    await setup();
    expect(userServiceMock.getById).not.toHaveBeenCalled();
    expect(component.errorMessage()).toContain('log in again');
  });

  it('should update the profile with the logged-in id', async () => {
    await setup();
    const updated = { ...me, firstname: 'Janet' };
    userServiceMock.update.mockResolvedValue(updated);

    await component.updateInfo({ firstname: 'Janet', lastname: 'Doe', age: 30 });

    expect(userServiceMock.update).toHaveBeenCalledWith(4, { firstname: 'Janet', lastname: 'Doe', age: 30 });
    expect(component.user()?.firstname).toBe('Janet');
  });

  it('should not change the password when the confirmation differs', async () => {
    await setup();
    component.passwordForm.setValue({ currentPassword: 'oldpass123', password: 'password1', confirmPassword: 'other' });
    await component.changePassword({ resetForm: vi.fn() } as unknown as FormGroupDirective);
    expect(userServiceMock.updatePassword).not.toHaveBeenCalled();
  });

  it('should change the password and reset the form', async () => {
    await setup();
    userServiceMock.updatePassword.mockResolvedValue(me);
    const formDirective = { resetForm: vi.fn() } as unknown as FormGroupDirective;
    component.passwordForm.setValue({ currentPassword: 'oldpass123', password: 'password1', confirmPassword: 'password1' });

    await component.changePassword(formDirective);

    expect(userServiceMock.updatePassword).toHaveBeenCalledWith(4, 'oldpass123', 'password1');
    expect(formDirective.resetForm).toHaveBeenCalled();
  });

  it('should say when the current password is wrong', async () => {
    await setup();
    userServiceMock.updatePassword.mockRejectedValue(new HttpErrorResponse({ status: 403 }));
    component.passwordForm.setValue({ currentPassword: 'wrong', password: 'password1', confirmPassword: 'password1' });

    await component.changePassword({ resetForm: vi.fn() } as unknown as FormGroupDirective);

    expect(component.errorMessage()).toBe('Your current password is incorrect.');
  });
});