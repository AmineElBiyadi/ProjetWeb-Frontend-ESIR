import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { UserCreate } from './user-create';
import { UserService } from '../services/user';

describe('UserCreate', () => {
  let fixture: ComponentFixture<UserCreate>;
  let component: UserCreate;
  const userServiceMock = { create: vi.fn() };
  const input = { firstname: 'Jane', lastname: 'Doe', age: 30, password: 'password1' };

  beforeEach(async () => {
    vi.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [UserCreate],
      providers: [provideRouter([]), { provide: UserService, useValue: userServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(UserCreate);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should pass withPassword to the form', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('input[formControlName="password"]')).not.toBeNull();
  });

  it('should create the user and open their page', async () => {
    userServiceMock.create.mockResolvedValue({ id: 12, ...input });
    const navigateSpy = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    await component.create(input);

    expect(userServiceMock.create).toHaveBeenCalledWith(input);
    expect(navigateSpy).toHaveBeenCalledWith(['/users', 12]);
    expect(component.saving()).toBe(false);
  });

  it('should show an error when creation fails', async () => {
    userServiceMock.create.mockRejectedValue(new Error('500'));
    await component.create(input);
    expect(component.errorMessage()).toContain('Could not create');
    expect(component.saving()).toBe(false);
  });
});