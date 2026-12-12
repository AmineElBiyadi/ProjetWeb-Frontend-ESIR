import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { UserDetail } from './user-detail';
import { UserService } from '../services/user';
import { AssociationService } from '../services/association';

describe('UserDetail', () => {
  let fixture: ComponentFixture<UserDetail>;
  let component: UserDetail;

  const userServiceMock = { getById: vi.fn() };
  const associationServiceMock = { getByMember: vi.fn() };

  async function setup(id = '2'): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [UserDetail],
      providers: [
        provideRouter([]),
        { provide: UserService, useValue: userServiceMock },
        { provide: AssociationService, useValue: associationServiceMock },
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
});