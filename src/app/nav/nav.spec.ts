import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Nav } from './nav';
import { TokenStorageService } from '../services/token-storage.service';

describe('Nav', () => {
  let fixture: ComponentFixture<Nav>;
  let router: Router;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Nav],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Nav);
    router = TestBed.inject(Router);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should have a link to /users', () => {
    const link = (fixture.nativeElement as HTMLElement).querySelector('a[href="/users"]');
    expect(link).not.toBeNull();
  });

  it('should clear the session and go to /login on logout', () => {
    const tokenStorage = TestBed.inject(TokenStorageService);
    tokenStorage.save('abc');
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const buttons = (fixture.nativeElement as HTMLElement).querySelectorAll('button');
    (buttons[buttons.length - 1] as HTMLButtonElement).click();

    expect(tokenStorage.isLogged()).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith('/login');
  });

  it('should have a link to /associations', () => {
    const link = (fixture.nativeElement as HTMLElement).querySelector('a[href="/associations"]');
    expect(link).not.toBeNull();
  });

  it('should have a link to /profile', () => {
    expect((fixture.nativeElement as HTMLElement).querySelector('a[href="/profile"]')).not.toBeNull();
  });
});