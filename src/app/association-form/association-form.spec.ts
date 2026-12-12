import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AssociationForm } from './association-form';
import { AssociationService } from '../services/association';
import { RoleService } from '../services/role';
import { UserService } from '../services/user';

describe('AssociationForm', () => {
  let fixture: ComponentFixture<AssociationForm>;
  let component: AssociationForm;

  const users = [
    { id: 1, firstname: 'John', lastname: 'Doe', age: 23 },
    { id: 2, firstname: 'Jane', lastname: 'Smith', age: 30 },
    { id: 3, firstname: 'Paul', lastname: 'Martin', age: 40 },
  ];
  const userServiceMock = { getAll: vi.fn() };
  const associationServiceMock = { getById: vi.fn(), create: vi.fn(), update: vi.fn() };
  const roleServiceMock = { sync: vi.fn() };

  async function setup(id?: string): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [AssociationForm],
      providers: [
        provideRouter([]),
        { provide: UserService, useValue: userServiceMock },
        { provide: AssociationService, useValue: associationServiceMock },
        { provide: RoleService, useValue: roleServiceMock },
      ],
    }).compileComponents();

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
    userServiceMock.getAll.mockResolvedValue(users);
    roleServiceMock.sync.mockResolvedValue(undefined);
    associationServiceMock.getById.mockResolvedValue({
      id: 9,
      name: 'Chess club',
      members: [
        { id: 1, name: 'Doe', firstname: 'John', age: 23, role: 'President' },
        { id: 2, name: 'Smith', firstname: 'Jane', age: 30, role: '' },
      ],
    });
  });

  describe('create mode', () => {
    it('should start empty and invalid', async () => {
      await setup();
      expect(component.isEdit()).toBe(false);
      expect(component.nameForm.invalid).toBe(true);
      expect(component.membersForm.invalid).toBe(true);
    });

    it('should add and remove a role field when members are (un)selected', async () => {
      await setup();
      component.membersForm.setValue({ memberIds: [1, 3] });
      expect(Object.keys(component.rolesForm.controls)).toEqual(['1', '3']);

      component.membersForm.setValue({ memberIds: [3] });
      expect(Object.keys(component.rolesForm.controls)).toEqual(['3']);
      expect(component.selectedUsers().map((u) => u.id)).toEqual([3]);
    });

    it('should create the association, then its roles', async () => {
      await setup();
      associationServiceMock.create.mockResolvedValue({ id: 12, name: 'Tennis', members: [] });

      component.nameForm.setValue({ name: ' Tennis ' });
      component.membersForm.setValue({ memberIds: [1, 2] });
      component.rolesForm.controls['1'].setValue('President');
      await component.save();

      expect(associationServiceMock.create).toHaveBeenCalledWith({ name: 'Tennis', idUsers: [1, 2] });
      expect(roleServiceMock.sync).toHaveBeenCalledWith(12, {}, { 1: 'President', 2: '' });
      expect(TestBed.inject(Router).navigate).toHaveBeenCalledWith(['/associations', 12]);
    });

    it('should not save without members', async () => {
      await setup();
      component.nameForm.setValue({ name: 'Tennis' });
      await component.save();
      expect(associationServiceMock.create).not.toHaveBeenCalled();
    });
  });

  describe('edit mode', () => {
    it('should pre-fill name, members and existing roles', async () => {
      await setup('9');
      expect(component.isEdit()).toBe(true);
      expect(component.nameForm.getRawValue().name).toBe('Chess club');
      expect(component.membersForm.getRawValue().memberIds).toEqual([1, 2]);
      expect(component.rolesForm.getRawValue()).toEqual({ 1: 'President', 2: '' });
    });

    it('should update, and sync roles from the initial ones', async () => {
      await setup('9');
      associationServiceMock.update.mockResolvedValue({ id: 9, name: 'Chess club', members: [] });

      component.membersForm.setValue({ memberIds: [2] });
      component.rolesForm.controls['2'].setValue('Treasurer');
      await component.save();

      expect(associationServiceMock.update).toHaveBeenCalledWith(9, { name: 'Chess club', idUsers: [2] });
      expect(roleServiceMock.sync).toHaveBeenCalledWith(9, { 1: 'President', 2: '' }, { 2: 'Treasurer' });
    });

    it('should show an error when saving fails', async () => {
      await setup('9');
      associationServiceMock.update.mockRejectedValue(new Error('500'));
      await component.save();
      expect(component.errorMessage()).toContain('Could not save');
    });
  });
});