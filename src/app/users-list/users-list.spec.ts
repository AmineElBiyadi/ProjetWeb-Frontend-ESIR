import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UsersList } from './users-list';
import { ApiHelperService } from '../services/api-helper.service';
import { User } from '../models/user';

describe('UsersList', () => {
  let component: UsersList;
  let fixture: ComponentFixture<UsersList>;

  const fakeUsers: User[] = [
    { id: 1, lastname: 'Doe', firstname: 'John', age: 23 },
    { id: 2, lastname: 'Doe', firstname: 'Jane', age: 32 },
  ];
  const apiMock = { get: vi.fn().mockResolvedValue(fakeUsers) };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UsersList],
      providers: [{ provide: ApiHelperService, useValue: apiMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(UsersList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load users from /users on init', () => {
    expect(apiMock.get).toHaveBeenCalledWith({ endpoint: '/users' });
    expect(component.dataSource()).toEqual(fakeUsers);
  });

  it('should render one row per user', () => {
    fixture.detectChanges();
    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('tr.mat-mdc-row');
    expect(rows.length).toBe(2);
  });
});