import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AssociationsList } from './associations-list';
import { AssociationService } from '../services/association';
import { TokenStorageService } from '../services/token-storage.service';
import { Association } from '../models/association';
import { adminToken, userToken } from '../testing/fake-jwt';

describe('AssociationsList', () => {
  let component: AssociationsList;
  let fixture: ComponentFixture<AssociationsList>;

  const member = (id: number, role = '') => ({ id, name: `Doe${id}`, firstname: 'John', age: 20, role });
  const fakeAssociations: Association[] = [
    {
      id: 1,
      name: 'Chess club',
      owner: { id: 1, name: 'Doe1', firstname: 'John' },
      members: [member(1, 'President'), member(2, 'Treasurer'), member(3)],
    },
    { id: 2, name: 'Tennis', owner: { id: 4, name: 'Martin', firstname: 'Paul' }, members: [member(4, 'President')] },
  ];
  const associationServiceMock = { getAll: vi.fn() };

  async function setup(token = userToken(2)): Promise<HTMLElement> {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [AssociationsList],
      providers: [provideRouter([]), { provide: AssociationService, useValue: associationServiceMock }],
    }).compileComponents();
    TestBed.inject(TokenStorageService).save(token);

    fixture = TestBed.createComponent(AssociationsList);
    component = fixture.componentInstance;
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  beforeEach(() => {
    vi.clearAllMocks();
    associationServiceMock.getAll.mockResolvedValue(fakeAssociations);
  });

  it('should display all associations with their president, member count and my role', async () => {
    const element = await setup();
    const rows = element.querySelectorAll('tr.clickable');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Chess club');
    expect(rows[0].textContent).toContain('John Doe1');
    expect(rows[0].textContent).toContain('3');
    expect(rows[0].textContent).toContain('Treasurer');
  });

  it('should filter by name, id or president', async () => {
    await setup();
    component.applyFilter('tennis');
    expect(component.dataSource.filteredData.map((a) => a.id)).toEqual([2]);
    component.applyFilter('martin');
    expect(component.dataSource.filteredData.map((a) => a.id)).toEqual([2]);
    component.applyFilter('1');
    expect(component.dataSource.filteredData.map((a) => a.id)).toEqual([1]);
  });

  it('should show only my associations when asked', async () => {
    await setup();
    component.showOnlyMine(true);
    expect(component.dataSource.data.map((a) => a.id)).toEqual([1]);
    component.showOnlyMine(false);
    expect(component.dataSource.data.length).toBe(2);
  });

  it('should sort the members column by number of members', async () => {
    await setup();
    expect(component.dataSource.sortingDataAccessor(fakeAssociations[0], 'members')).toBe(3);
  });

  it('should offer to create an association to a user only', async () => {
    expect((await setup()).querySelector('a[href="/associations/new"]')).not.toBeNull();
    TestBed.resetTestingModule();
    const adminView = await setup(adminToken());
    expect(adminView.querySelector('a[href="/associations/new"]')).toBeNull();
    expect(component.displayedColumns).not.toContain('myRole');
  });

  it('should open the association detail page on click', async () => {
    const element = await setup();
    const navigateSpy = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    (element.querySelector('tr.clickable') as HTMLElement).click();
    expect(navigateSpy).toHaveBeenCalledWith(['/associations', 1]);
  });

  it('should show an error when loading fails', async () => {
    associationServiceMock.getAll.mockRejectedValue(new Error('500'));
    expect((await setup()).querySelector('.error')).not.toBeNull();
  });
});
