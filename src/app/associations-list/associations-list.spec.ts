import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AssociationsList } from './associations-list';
import { AssociationService } from '../services/association';
import { Association } from '../models/association';

describe('AssociationsList', () => {
  let component: AssociationsList;
  let fixture: ComponentFixture<AssociationsList>;

  const member = (id: number) => ({ id, name: 'Doe', firstname: 'John', age: 20, role: '' });
  const fakeAssociations: Association[] = [
    { id: 1, name: 'Chess club', members: [member(1), member(2), member(3)] },
    { id: 2, name: 'Tennis', members: [member(1)] },
  ];
  const associationServiceMock = { getAll: vi.fn() };

  async function setup(): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [AssociationsList],
      providers: [
        provideRouter([]),
        { provide: AssociationService, useValue: associationServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AssociationsList);
    component = fixture.componentInstance;
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(() => {
    vi.clearAllMocks();
    associationServiceMock.getAll.mockResolvedValue(fakeAssociations);
  });

  it('should load and display all associations with their member count', async () => {
    await setup();
    const rows = fixture.nativeElement.querySelectorAll('tr.clickable');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Chess club');
    expect(rows[0].textContent).toContain('3');
  });

  it('should filter by name', async () => {
    await setup();
    component.applyFilter('tennis');
    expect(component.dataSource.filteredData.map((a) => a.id)).toEqual([2]);
  });

  it('should filter by id', async () => {
    await setup();
    component.applyFilter('1');
    expect(component.dataSource.filteredData.map((a) => a.id)).toEqual([1]);
  });

  it('should sort the members column by number of members', async () => {
    await setup();
    expect(component.dataSource.sortingDataAccessor(fakeAssociations[0], 'members')).toBe(3);
  });

  it('should open the association detail page on click', async () => {
    await setup();
    const navigateSpy = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture.nativeElement.querySelector('tr.clickable').click();
    expect(navigateSpy).toHaveBeenCalledWith(['/associations', 1]);
  });

  it('should show an error when loading fails', async () => {
    associationServiceMock.getAll.mockRejectedValue(new Error('500'));
    await setup();
    expect(fixture.nativeElement.querySelector('.error')).not.toBeNull();
  });
});