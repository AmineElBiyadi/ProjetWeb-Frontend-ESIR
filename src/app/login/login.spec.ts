import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Login } from './login';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should read username and password when clicking Login', () => {
    const logSpy = vi.spyOn(console, 'log');
    const element = fixture.nativeElement as HTMLElement;

    (element.querySelector('#username') as HTMLInputElement).value = '1';
    (element.querySelector('#password') as HTMLInputElement).value = 'secret';
    (element.querySelector('button') as HTMLButtonElement).click();

    expect(logSpy).toHaveBeenCalledWith('1', 'secret');
  });
});
