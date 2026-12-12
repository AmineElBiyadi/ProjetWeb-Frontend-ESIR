import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { UserDetail } from './user-detail';
import { UserService } from '../services/user';
import { AssociationService } from '../services/association';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';

describe('UserDetail', () => {
  let fixture: ComponentFixture<UserDetail>;
  let component: UserDetail;

  const userServiceMock = { getById: vi.fn(), delete: vi.fn(), update: vi.fn(), resetPassword: vi.fn() };
  const associationServiceMock = { getByMember: vi.fn() };

  const dialogMock = { open: vi.fn() };

  async function setup(id = '2'): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [UserDetail],
      providers: [
        provideRouter([]),
        { provide: UserService, useValue: userServiceMock },
        { provide: AssociationService, useValue: associationServiceMock },
        { provide: MatDialog, useValue: dialogMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UserDetail);
    fixture.componentRef.setInput('id', id);
    component = fixture.componentInstance;
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(() => {
    vi.clearAllMocks();
    userServiceMock.getById.mockResolvedValue({ id: 2, lastname: 'Doe', firstname: 'John', age: 23 });
    associationServiceMock.getByMember.mockResolvedValue([
      { id: 1, name: 'Chess', members: [{ id: 2, name: 'Doe', firstname: 'John', age: 23, role: 'president' }] },
      { id: 5, name: 'Tennis', members: [{ id: 2, name: 'Doe', firstname: 'John', age: 23, role: '' }] },
    ]);
  });

  it('should load the user from the :id parameter', async () => {
    await setup('2');
    expect(userServiceMock.getById).toHaveBeenCalledWith(2);
    expect(associationServiceMock.getByMember).toHaveBeenCalledWith(2);
    expect(fixture.nativeElement.textContent).toContain('John Doe');
  });

  it('should list the associations with the role of the user', async () => {
    await setup();
    const items = fixture.nativeElement.querySelectorAll('a[mat-list-item]');
    expect(items.length).toBe(2);
    expect(items[0].textContent).toContain('president');
    expect(items[1].textContent).toContain('Member');
    expect(items[0].getAttribute('href')).toBe('/associations/1');
  });

  it('should show an error when the user does not exist', async () => {
    userServiceMock.getById.mockRejectedValue(new Error('404'));
    await setup('999');
    expect(component.errorMessage()).toContain('#999');
    expect(fixture.nativeElement.querySelector('.error')).not.toBeNull();
  });

  it('should delete the user and go back to the list when confirmed', async () => {
    await setup();
    dialogMock.open.mockReturnValue({ afterClosed: () => of(true) });
    userServiceMock.delete.mockResolvedValue(undefined);
    const navigateSpy = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    await component.deleteUser(component.user()!);

    expect(userServiceMock.delete).toHaveBeenCalledWith(2);
    expect(navigateSpy).toHaveBeenCalledWith('/users');
  });

  it('should not delete when the dialog is cancelled', async () => {
    await setup();
    dialogMock.open.mockReturnValue({ afterClosed: () => of(false) });

    await component.deleteUser(component.user()!);

    expect(userServiceMock.delete).not.toHaveBeenCalled();
  });

  it('should show an error when the delete fails', async () => {
    await setup();
    dialogMock.open.mockReturnValue({ afterClosed: () => of(true) });
    userServiceMock.delete.mockRejectedValue(new Error('500'));

    await component.deleteUser(component.user()!);

    expect(component.errorMessage()).toContain('Could not delete');
  });
  

  it('should let the administrator edit the user information', async () => {
    await setup();
    userServiceMock.update.mockResolvedValue({ id: 2, lastname: 'Smith', firstname: 'John', age: 30 });
    component.editing.set(true);

    await component.updateInfo({ lastname: 'Smith', firstname: 'John', age: 30 });

    expect(userServiceMock.update).toHaveBeenCalledWith(2, { lastname: 'Smith', firstname: 'John', age: 30 });
    expect(component.user()?.lastname).toBe('Smith');
    expect(component.editing()).toBe(false);
  });

  it('should let the administrator set a new password', async () => {
    await setup();
    userServiceMock.resetPassword.mockResolvedValue({ id: 2 });
    component.passwordForm.setValue({ password: 'newpass123', confirmPassword: 'newpass123' });
    const formDirective = { resetForm: vi.fn() } as never;

    await component.resetPassword(formDirective);

    expect(userServiceMock.resetPassword).toHaveBeenCalledWith(2, 'newpass123');
  });

  it('should not send a password when the confirmation does not match', async () => {
    await setup();
    component.passwordForm.setValue({ password: 'newpass123', confirmPassword: 'other1234' });

    await component.resetPassword({ resetForm: vi.fn() } as never);

    expect(userServiceMock.resetPassword).not.toHaveBeenCalled();
  });
});
