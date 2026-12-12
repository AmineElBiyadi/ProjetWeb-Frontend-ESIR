import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AssociationForm } from './association-form';
import { AssociationService } from '../services/association';
import { RoleService } from '../services/role';
import { UserService } from '../services/user';
import { TokenStorageService } from '../services/token-storage.service';
import { adminToken, userToken } from '../testing/fake-jwt';

describe('AssociationForm', () => {
  let fixture: ComponentFixture<AssociationForm>;
  let component: AssociationForm;

  const userServiceMock = { getById: vi.fn(), search: vi.fn() };
  const associationServiceMock = { getById: vi.fn(), create: vi.fn(), update: vi.fn() };
  const roleServiceMock = { sync: vi.fn() };

  async function setup(token: string, id?: string): Promise<void> {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [AssociationForm],
      providers: [
        provideRouter([]),
        { provide: UserService, useValue: userServiceMock },
        { provide: AssociationService, useValue: associationServiceMock },
        { provide: RoleService, useValue: roleServiceMock },
      ],
    }).compileComponents();
    TestBed.inject(TokenStorageService).save(token);

    fixture = TestBed.createComponent(AssociationForm);
    if (id !== undefined) {
      fixture.componentRef.setInput('id', id);
    }
    component = fixture.componentInstance;
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(() => {
    vi.clearAllMocks();
    userServiceMock.getById.mockResolvedValue({ id: 1, firstname: 'John', lastname: 'Doe', age: 23 });
    userServiceMock.search.mockResolvedValue([
      { id: 1, firstname: 'John', lastname: 'Doe' },
      { id: 3, firstname: 'Paul', lastname: 'Martin' },
    ]);
    roleServiceMock.sync.mockResolvedValue(undefined);
    associationServiceMock.getById.mockResolvedValue({
      id: 9,
      name: 'Chess club',
      owner: { id: 1, name: 'Doe', firstname: 'John' },
      members: [
        { id: 1, name: 'Doe', firstname: 'John', age: 23, role: 'President' },
        { id: 2, name: 'Smith', firstname: 'Jane', age: 30, role: 'Treasurer' },
      ],
    });
  });

  describe('create mode', () => {
    it('should start with the logged-in user as president and no role field for them', async () => {
      await setup(userToken(1));
      expect(component.isEdit()).toBe(false);
      expect(component.nameForm.invalid).toBe(true);
      expect(component.presidentId()).toBe(1);
      expect(component.membersForm.getRawValue().memberIds).toEqual([1]);
      expect(Object.keys(component.rolesForm.controls)).toEqual([]);
    });

    it('should search users and hide those already selected', async () => {
      await setup(userToken(1));
      component.searchControl.setValue(' Martin ');
      await component.search();

      expect(userServiceMock.search).toHaveBeenCalledWith('Martin');
      expect(component.searchResults().map((user) => user.id)).toEqual([3]);
    });

    it('should search from the form without reloading the page or leaving the members step', async () => {
      await setup(userToken(1), '9');
      const stepper = fixture.nativeElement.querySelector('mat-stepper');
      fixture.debugElement.query((el) => el.name === 'mat-stepper').componentInstance.selectedIndex = 1;
      fixture.detectChanges();

      component.searchControl.setValue('Martin');
      const form = fixture.nativeElement.querySelector('form.search') as HTMLFormElement;
      const submit = new Event('submit', { cancelable: true });
      form.dispatchEvent(submit);
      await fixture.whenStable();

      expect(stepper).not.toBeNull();
      expect(submit.defaultPrevented).toBe(true);
      expect(userServiceMock.search).toHaveBeenCalledWith('Martin');
      expect(fixture.debugElement.query((el) => el.name === 'mat-stepper').componentInstance.selectedIndex).toBe(1);
    });

    it('should add and remove members with their role field, but never remove the president', async () => {
      await setup(userToken(1));
      component.addMember({ id: 3, firstname: 'Paul', lastname: 'Martin' });
      expect(Object.keys(component.rolesForm.controls)).toEqual(['3']);
      expect(component.selectedUsers().map((user) => user.id)).toEqual([1, 3]);

      component.removeMember({ id: 1, firstname: 'John', lastname: 'Doe' });
      component.removeMember({ id: 3, firstname: 'Paul', lastname: 'Martin' });
      expect(component.membersForm.getRawValue().memberIds).toEqual([1]);
      expect(Object.keys(component.rolesForm.controls)).toEqual([]);
    });

    it('should create the association, then its roles', async () => {
      await setup(userToken(1));
      associationServiceMock.create.mockResolvedValue({ id: 12, name: 'Tennis', owner: null, members: [] });

      component.nameForm.setValue({ name: ' Tennis ' });
      component.addMember({ id: 3, firstname: 'Paul', lastname: 'Martin' });
      component.rolesForm.controls['3'].setValue('Treasurer');
      await component.save();

      expect(associationServiceMock.create).toHaveBeenCalledWith({ name: 'Tennis', idUsers: [1, 3] });
      expect(roleServiceMock.sync).toHaveBeenCalledWith(12, {}, { 3: 'Treasurer' });
      expect(TestBed.inject(Router).navigate).toHaveBeenCalledWith(['/associations', 12]);
    });

    it('should not save without a name', async () => {
      await setup(userToken(1));
      await component.save();
      expect(associationServiceMock.create).not.toHaveBeenCalled();
    });
  });

  describe('edit mode', () => {
    it('should pre-fill name, members and the roles of non-presidents', async () => {
      await setup(userToken(1), '9');
      expect(component.isEdit()).toBe(true);
      expect(component.nameForm.getRawValue().name).toBe('Chess club');
      expect(component.membersForm.getRawValue().memberIds).toEqual([1, 2]);
      expect(component.rolesForm.getRawValue()).toEqual({ 2: 'Treasurer' });
    });

    it('should update, without syncing the roles of removed members', async () => {
      await setup(userToken(1), '9');
      associationServiceMock.update.mockResolvedValue({ id: 9, name: 'Chess club', owner: null, members: [] });

      component.removeMember({ id: 2, firstname: 'Jane', lastname: 'Smith' });
      component.addMember({ id: 3, firstname: 'Paul', lastname: 'Martin' });
      component.rolesForm.controls['3'].setValue('Secretary');
      await component.save();

      expect(associationServiceMock.update).toHaveBeenCalledWith(9, { name: 'Chess club', idUsers: [1, 3] });
      expect(roleServiceMock.sync).toHaveBeenCalledWith(9, {}, { 3: 'Secretary' });
    });

    it('should let an administrator edit', async () => {
      await setup(adminToken(), '9');
      expect(component.forbidden()).toBe(false);
      expect(component.presidentId()).toBe(1);
    });

    it('should refuse a member who is not the president', async () => {
      await setup(userToken(2), '9');
      expect(component.forbidden()).toBe(true);
      expect(fixture.nativeElement.textContent).toContain('Only the president');
    });

    it('should show an error when saving fails', async () => {
      await setup(userToken(1), '9');
      associationServiceMock.update.mockRejectedValue(new Error('500'));
      await component.save();
      expect(component.errorMessage()).toContain('Could not save');
    });
  });
});
