import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UsersList } from './users-list';
import { UserService } from '../services/user';   
import { User } from '../models/user';
import { Router ,provideRouter } from '@angular/router';

describe('UsersList', () => {
  let component: UsersList;
  let fixture: ComponentFixture<UsersList>;

  const fakeUsers: User[] = [
    { id: 1, lastname: 'Doe', firstname: 'John', age: 23 },
    { id: 2, lastname: 'Smith', firstname: 'Jane', age: 32 },
    { id: 3, lastname: 'Martin', firstname: 'Paul', age: 45 },
  ];
  const userServiceMock = { getAll: vi.fn() };

  async function setup(): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [UsersList],
      providers: [
        provideRouter([]),
        { provide: UserService, useValue: userServiceMock , },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(UsersList);
    component = fixture.componentInstance;
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function rows(): NodeListOf<Element> {
    return (fixture.nativeElement as HTMLElement).querySelectorAll('tr.mat-mdc-row:not(:has(.no-data))');
  }

  beforeEach(() => {
    vi.clearAllMocks();
    userServiceMock.getAll.mockResolvedValue(fakeUsers);
  });

  it('should load and display all users', async () => {
    await setup();
    expect(userServiceMock.getAll).toHaveBeenCalled();
    expect(component.loading()).toBe(false);
    expect(rows().length).toBe(3);
  });

  it('should filter users by name', async () => {
    await setup();
    component.applyFilter('jane');
    fixture.detectChanges();
    expect(component.dataSource.filteredData.map((u) => u.id)).toEqual([2]);
    expect(rows().length).toBe(1);
  });

  it('should filter users by id', async () => {
    await setup();
    component.applyFilter('3');
    expect(component.dataSource.filteredData.map((u) => u.id)).toContain(3);
  });

  it('should show a message when nothing matches', async () => {
    await setup();
    component.applyFilter('zzz');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('.no-data')?.textContent).toContain('zzz');
  });

  it('should connect the sort to the data source', async () => {
    await setup();
    expect(component.dataSource.sort).toBeTruthy();
  });

  it('should show an error when loading fails', async () => {
    userServiceMock.getAll.mockRejectedValue(new Error('500'));
    await setup();
    expect(component.errorMessage()).toContain('Could not load');
    expect((fixture.nativeElement as HTMLElement).querySelector('.error')).not.toBeNull();
  });

  it('should open the user detail page when a row is clicked', async () => {
    await setup();
    const navigateSpy = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    (rows()[0] as HTMLElement).click();
    expect(navigateSpy).toHaveBeenCalledWith(['/users', 1]);
  });

  it('should have a "New user" link to /users/new', async () => {
    await setup();
    const link = (fixture.nativeElement as HTMLElement).querySelector('a[href="/users/new"]');
    expect(link).not.toBeNull();
  });
});