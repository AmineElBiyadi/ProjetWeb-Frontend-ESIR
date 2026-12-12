import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserForm } from './user-form';
import { UserInput } from '../../models/user';

describe('UserForm', () => {
  let fixture: ComponentFixture<UserForm>;
  let component: UserForm;
  let emitted: UserInput[];

  async function setup(inputs: Record<string, unknown> = {}): Promise<void> {
    await TestBed.configureTestingModule({ imports: [UserForm] }).compileComponents();
    fixture = TestBed.createComponent(UserForm);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    component = fixture.componentInstance;
    emitted = [];
    component.save.subscribe((value) => emitted.push(value));
    await fixture.whenStable();
  }

  it('should be invalid when empty and not emit', async () => {
    await setup();
    component.submit();
    expect(component.form.invalid).toBe(true);
    expect(emitted).toEqual([]);
  });

  it('should reject an age under 18', async () => {
    await setup();
    component.form.controls.age.setValue(15);
    expect(component.form.controls.age.hasError('min')).toBe(true);
  });

  it('should emit trimmed values without password by default', async () => {
    await setup();
    component.form.patchValue({ firstname: ' Jane ', lastname: 'Doe', age: 30 });
    component.submit();
    expect(emitted).toEqual([{ firstname: 'Jane', lastname: 'Doe', age: 30 }]);
  });

  it('should require matching passwords when withPassword is true', async () => {
    await setup({ withPassword: true });
    component.form.patchValue({
      firstname: 'Jane', lastname: 'Doe', age: 30,
      password: 'password1', confirmPassword: 'password2',
    });
    component.submit();
    expect(component.form.hasError('passwordsMismatch')).toBe(true);
    expect(emitted).toEqual([]);
  });

  it('should emit the password when withPassword is true and valid', async () => {
    await setup({ withPassword: true });
    component.form.patchValue({
      firstname: 'Jane', lastname: 'Doe', age: 30,
      password: 'password1', confirmPassword: 'password1',
    });
    component.submit();
    expect(emitted[0].password).toBe('password1');
  });

  it('should pre-fill the form from the user input', async () => {
    await setup({ user: { id: 1, firstname: 'John', lastname: 'Doe', age: 23 } });
    expect(component.form.getRawValue()).toMatchObject({ firstname: 'John', lastname: 'Doe', age: 23 });
  });
});