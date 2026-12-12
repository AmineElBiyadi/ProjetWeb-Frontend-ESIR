import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { AssociationDetail } from './association-detail';
import { AssociationService } from '../services/association';

describe('AssociationDetail', () => {
  let fixture: ComponentFixture<AssociationDetail>;
  let component: AssociationDetail;

  const associationServiceMock = { getById: vi.fn(), getMinutes: vi.fn(), delete: vi.fn() };
  const dialogMock = { open: vi.fn() };

  async function setup(id = '1'): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [AssociationDetail],
      providers: [
        provideRouter([]),
        { provide: AssociationService, useValue: associationServiceMock },
        { provide: MatDialog, useValue: dialogMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AssociationDetail);
    fixture.componentRef.setInput('id', id);
    component = fixture.componentInstance;
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(() => {
    vi.clearAllMocks();
    associationServiceMock.getById.mockResolvedValue({
      id: 1,
      name: 'Chess club',
      members: [
        { id: 3, name: 'Zed', firstname: 'Anna', age: 30, role: '' },
        { id: 2, name: 'Doe', firstname: 'John', age: 23, role: 'president' },
        { id: 4, name: 'Adams', firstname: 'Bob', age: 40, role: '' },
      ],
    });
    associationServiceMock.getMinutes.mockResolvedValue([
      { id: 7, content: 'Budget voted', date: '12/12/2026', associationId: 1,
        voters: [{ id: 2, lastname: 'Doe', firstname: 'John', age: 23 }] },
    ]);
  });

  it('should load the association and its minutes from the :id parameter', async () => {
    await setup('1');
    expect(associationServiceMock.getById).toHaveBeenCalledWith(1);
    expect(associationServiceMock.getMinutes).toHaveBeenCalledWith(1);
    expect(fixture.nativeElement.textContent).toContain('Chess club');
    expect(fixture.nativeElement.textContent).toContain('Budget voted');
  });

  it('should list members with a role first, then alphabetically', async () => {
    await setup();
    expect(component.sortedMembers().map((m) => m.name)).toEqual(['Doe', 'Adams', 'Zed']);
  });

  it('should link each member to their user page', async () => {
    await setup();
    const link = fixture.nativeElement.querySelector('td a');
    expect(link.getAttribute('href')).toBe('/users/2');
  });

  it('should show an error when the association does not exist', async () => {
    associationServiceMock.getById.mockRejectedValue(new Error('404'));
    await setup('999');
    expect(component.errorMessage()).toContain('#999');
  });

  it('should delete and go back to the list when confirmed', async () => {
    await setup();
    dialogMock.open.mockReturnValue({ afterClosed: () => of(true) });
    associationServiceMock.delete.mockResolvedValue(undefined);
    const navigateSpy = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    await component.deleteAssociation(component.association()!);

    expect(associationServiceMock.delete).toHaveBeenCalledWith(1);
    expect(navigateSpy).toHaveBeenCalledWith('/associations');
  });

  it('should not delete when cancelled', async () => {
    await setup();
    dialogMock.open.mockReturnValue({ afterClosed: () => of(false) });
    await component.deleteAssociation(component.association()!);
    expect(associationServiceMock.delete).not.toHaveBeenCalled();
  });
});