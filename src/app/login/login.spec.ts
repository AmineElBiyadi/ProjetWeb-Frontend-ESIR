import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Login } from './login';
import { ApiHelperService } from '../services/api-helper.service';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;

  const apiMock = { post: vi.fn().mockResolvedValue({ access_token: 'fake-token' }) };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [{ provide: ApiHelperService, useValue: apiMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should POST credentials to /auth/login when clicking Login', () => {
    const element = fixture.nativeElement as HTMLElement;
    (element.querySelector('#username') as HTMLInputElement).value = '1';
    (element.querySelector('#password') as HTMLInputElement).value = 'secret';
    (element.querySelector('button') as HTMLButtonElement).click();

    expect(apiMock.post).toHaveBeenCalledWith({
      endpoint: '/auth/login',
      data: { username: '1', password: 'secret' },
    });
  });
});
