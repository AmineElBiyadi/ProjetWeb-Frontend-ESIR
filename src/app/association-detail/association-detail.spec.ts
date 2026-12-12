import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, provideRouter } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { AssociationDetail } from './association-detail';
import { AssociationService } from '../services/association';
import { MinuteService } from '../services/minute';
import { TokenStorageService } from '../services/token-storage.service';
import { Association } from '../models/association';
import { adminToken, userToken } from '../testing/fake-jwt';

describe('AssociationDetail', () => {
  let fixture: ComponentFixture<AssociationDetail>;
  let component: AssociationDetail;

  const associationServiceMock = {
    getById: vi.fn(),
    getMinutes: vi.fn(),
    delete: vi.fn(),
    join: vi.fn(),
    leave: vi.fn(),
    transferOwnership: vi.fn(),
  };
  const minuteServiceMock = { create: vi.fn() };
  const dialogMock = { open: vi.fn() };

  const club = (): Association => ({
    id: 1,
    name: 'Chess club',
    owner: { id: 2, name: 'Doe', firstname: 'John' },
    members: [
      { id: 3, name: 'Zed', firstname: 'Anna', age: 30, role: '' },
      { id: 2, name: 'Doe', firstname: 'John', age: 23, role: 'President' },
      { id: 4, name: 'Adams', firstname: 'Bob', age: 40, role: 'Treasurer' },
    ],
  });

  async function setup(token: string, id = '1'): Promise<HTMLElement> {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [AssociationDetail],
      providers: [
        provideRouter([]),
        { provide: AssociationService, useValue: associationServiceMock },
        { provide: MinuteService, useValue: minuteServiceMock },
        { provide: MatDialog, useValue: dialogMock },
      ],
    }).compileComponents();
    TestBed.inject(TokenStorageService).save(token);

    fixture = TestBed.createComponent(AssociationDetail);
    fixture.componentRef.setInput('id', id);
    component = fixture.componentInstance;
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  const buttonLabels = (element: HTMLElement) =>
    [...element.querySelectorAll('mat-card-actions button, mat-card-actions a')].map((button) =>
      [...button.querySelectorAll('.mdc-button__label')]
        .map((label) => label.textContent!.trim())
        .join(''),
    );

  const newMinuteButton = (element: HTMLElement) =>
    [...element.querySelectorAll('button')].find((button) => button.textContent?.includes('New minute'));

  beforeEach(() => {
    vi.clearAllMocks();
    associationServiceMock.getById.mockResolvedValue(club());
    associationServiceMock.getMinutes.mockResolvedValue([
      {
        id: 7,
        content: 'Budget voted',
        date: '12/12/2026',
        associationId: 1,
        voters: [{ id: 2, lastname: 'Doe', firstname: 'John', age: 23 }],
      },
    ]);
  });

  describe('as the president', () => {
    it('should show the president, the minutes and the management actions', async () => {
      const element = await setup(userToken(2));
      expect(associationServiceMock.getMinutes).toHaveBeenCalledWith(1);
      expect(element.textContent).toContain('President: John Doe');
      expect(element.textContent).toContain('Budget voted');
      expect(buttonLabels(element)).toEqual(['Delete', 'Edit']);
      expect(element.textContent).toContain('Transfer the presidency');
    });

    it('should list the president first, then members with a role, then alphabetically', async () => {
      await setup(userToken(2));
      expect(component.sortedMembers().map((m) => m.name)).toEqual(['Doe', 'Adams', 'Zed']);
    });

    it('should transfer the presidency after confirmation', async () => {
      await setup(userToken(2));
      dialogMock.open.mockReturnValue({ afterClosed: () => of(true) });
      associationServiceMock.transferOwnership.mockResolvedValue({
        ...club(),
        owner: { id: 3, name: 'Zed', firstname: 'Anna' },
      });

      component.newPresidentId.set(3);
      await component.transferPresidency(component.association()!);

      expect(associationServiceMock.transferOwnership).toHaveBeenCalledWith(1, 3);
      expect(component.isPresident()).toBe(false);
    });

    it('should delete and go back to the list when confirmed', async () => {
      await setup(userToken(2));
      dialogMock.open.mockReturnValue({ afterClosed: () => of(true) });
      associationServiceMock.delete.mockResolvedValue(undefined);
      const navigateSpy = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

      await component.deleteAssociation(component.association()!);

      expect(associationServiceMock.delete).toHaveBeenCalledWith(1);
      expect(navigateSpy).toHaveBeenCalledWith('/associations');
    });

    it('should not delete when cancelled', async () => {
      await setup(userToken(2));
      dialogMock.open.mockReturnValue({ afterClosed: () => of(false) });
      await component.deleteAssociation(component.association()!);
      expect(associationServiceMock.delete).not.toHaveBeenCalled();
    });

    it('should open the minute form from the New minute button', async () => {
      const element = await setup(userToken(2));
      expect(element.querySelector('app-minute-form')).toBeNull();

      newMinuteButton(element)!.click();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(element.querySelector('app-minute-form')).not.toBeNull();
      expect(newMinuteButton(element)).toBeUndefined();
    });

    it('should add a minute, reload the minutes and close the form', async () => {
      await setup(userToken(2));
      component.showMinuteForm.set(true);
      minuteServiceMock.create.mockResolvedValue({ id: 8 });

      await component.addMinute(component.association()!, {
        date: '01/12/2026',
        content: 'New members welcomed',
        idVoters: [2, 3],
      });

      expect(minuteServiceMock.create).toHaveBeenCalledWith({
        date: '01/12/2026',
        content: 'New members welcomed',
        idVoters: [2, 3],
        idAssociation: 1,
      });
      expect(associationServiceMock.getMinutes).toHaveBeenCalledTimes(2);
      expect(component.showMinuteForm()).toBe(false);
    });

    it('should keep the form open and show the server message when the minute is refused', async () => {
      await setup(userToken(2));
      component.showMinuteForm.set(true);
      minuteServiceMock.create.mockRejectedValue(
        new HttpErrorResponse({ status: 400, error: { message: 'Invalid minute date: 31/02/2026' } }),
      );

      await component.addMinute(component.association()!, { date: '31/02/2026', content: 'x', idVoters: [2] });

      expect(component.minuteError()).toBe('Invalid minute date: 31/02/2026');
      expect(component.showMinuteForm()).toBe(true);
    });
  });

  describe('as a simple member', () => {
    it('should show the minutes and a Leave button, but no management actions', async () => {
      const element = await setup(userToken(3));
      expect(element.textContent).toContain('Budget voted');
      expect(buttonLabels(element)).toEqual(['Leave']);
      expect(element.textContent).not.toContain('Transfer the presidency');
      expect(newMinuteButton(element)).toBeUndefined();
    });

    it('should leave after confirmation', async () => {
      await setup(userToken(3));
      dialogMock.open.mockReturnValue({ afterClosed: () => of(true) });
      associationServiceMock.leave.mockResolvedValue({
        ...club(),
        members: club().members.filter((member) => member.id !== 3),
      });

      await component.leave(component.association()!);

      expect(associationServiceMock.leave).toHaveBeenCalledWith(1);
      expect(component.isMember()).toBe(false);
      expect(component.minutes()).toEqual([]);
    });
  });

  describe('as a non-member', () => {
    it('should hide the minutes and offer to join', async () => {
      const element = await setup(userToken(9));
      expect(associationServiceMock.getMinutes).not.toHaveBeenCalled();
      expect(element.textContent).toContain('Only members can read the minutes');
      expect(buttonLabels(element)).toEqual(['Join']);
      expect(element.querySelector('td a')).toBeNull();
    });

    it('should join, then load the minutes', async () => {
      await setup(userToken(9));
      associationServiceMock.join.mockResolvedValue({
        ...club(),
        members: [...club().members, { id: 9, name: 'New', firstname: 'Nina', age: 22, role: '' }],
      });

      await component.join(component.association()!);

      expect(associationServiceMock.join).toHaveBeenCalledWith(1);
      expect(component.isMember()).toBe(true);
      expect(associationServiceMock.getMinutes).toHaveBeenCalledWith(1);
    });

    it('should show the server message when an action is refused', async () => {
      await setup(userToken(9));
      associationServiceMock.join.mockRejectedValue(
        new HttpErrorResponse({ status: 409, error: { message: 'You are already a member of this association.' } }),
      );

      await component.join(component.association()!);

      expect(component.errorMessage()).toBe('You are already a member of this association.');
    });
  });

  describe('as an administrator', () => {
    it('should manage any association, see the minutes and link members to their page', async () => {
      const element = await setup(adminToken(2));
      expect(component.isPresident()).toBe(false);
      expect(buttonLabels(element)).toEqual(['Delete', 'Edit']);
      expect(associationServiceMock.getMinutes).toHaveBeenCalledWith(1);
      expect(element.querySelector('td a')?.getAttribute('href')).toBe('/users/2');
      expect(newMinuteButton(element)).toBeDefined();
    });
  });

  it('should show an error when the association does not exist', async () => {
    associationServiceMock.getById.mockRejectedValue(new Error('404'));
    await setup(userToken(2), '999');
    expect(component.errorMessage()).toContain('#999');
  });
});
