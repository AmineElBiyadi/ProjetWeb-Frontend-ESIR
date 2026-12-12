import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Nav } from './nav';
import { TokenStorageService } from '../services/token-storage.service';
import { adminToken, userToken } from '../testing/fake-jwt';

describe('Nav', () => {
  let fixture: ComponentFixture<Nav>;
  let router: Router;

  async function setup(token: string): Promise<HTMLElement> {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Nav],
      providers: [provideRouter([])],
    }).compileComponents();
    TestBed.inject(TokenStorageService).save(token);

    fixture = TestBed.createComponent(Nav);
    router = TestBed.inject(Router);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('should show Associations and Profile, but not Users, to a user', async () => {
    const element = await setup(userToken(3));
    expect(element.querySelector('a[href="/associations"]')).not.toBeNull();
    expect(element.querySelector('a[href="/profile"]')).not.toBeNull();
    expect(element.querySelector('a[href="/users"]')).toBeNull();
  });

  it('should show Users and the administrator badge, but not Profile, to an administrator', async () => {
    const element = await setup(adminToken());
    expect(element.querySelector('a[href="/users"]')).not.toBeNull();
    expect(element.querySelector('a[href="/profile"]')).toBeNull();
    expect(element.textContent).toContain('Administrator');
  });

  it('should clear the session and go to /login on logout', async () => {
    const element = await setup(userToken(3));
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const buttons = element.querySelectorAll('button');
    (buttons[buttons.length - 1] as HTMLButtonElement).click();

    expect(TestBed.inject(TokenStorageService).isLogged()).toBe(false);
    expect(navigateSpy).toHaveBeenCalledWith('/login');
  });
});
