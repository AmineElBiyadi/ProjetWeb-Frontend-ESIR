
import { Component, OnInit, input, output } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { User, UserInput } from '../../models/user';

/** Group validator: "password" and "confirmPassword" must be equal. */
export const passwordsMatch: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
  const password = group.get('password')?.value;
  const confirm = group.get('confirmPassword')?.value;
  return password === confirm ? null : { passwordsMismatch: true };
};

@Component({
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  selector: 'app-user-form',
  styleUrl: './user-form.scss',
  templateUrl: './user-form.html',
})
export class UserForm implements OnInit {
  /** Values to pre-fill (edit mode). */
  readonly user = input<User | null>(null);
  /** Show and require the password fields. */
  readonly withPassword = input(false);
  readonly submitLabel = input('Save');
  /** Disables the button while the parent is saving. */
  readonly saving = input(false);

  /** Emitted with the cleaned values when the form is valid and submitted. */
  readonly save = output<UserInput>();

  readonly form = new FormGroup(
    {
      firstname: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.maxLength(50)],
      }),
      lastname: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.maxLength(50)],
      }),
      age: new FormControl<number | null>(null, [
        Validators.required,
        Validators.min(18),
        Validators.max(120),
      ]),
      password: new FormControl('', { nonNullable: true }),
      confirmPassword: new FormControl('', { nonNullable: true }),
    },
    { validators: passwordsMatch },
  );

  ngOnInit(): void {
    const user = this.user();
    if (user) {
      this.form.patchValue({ firstname: user.firstname, lastname: user.lastname, age: user.age });
    }
    if (this.withPassword()) {
      this.form.controls.password.setValidators([Validators.required, Validators.minLength(8)]);
      this.form.controls.password.updateValueAndValidity();
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { firstname, lastname, age, password } = this.form.getRawValue();
    const value: UserInput = { firstname: firstname.trim(), lastname: lastname.trim(), age: age! };
    if (this.withPassword()) {
      value.password = password;
    }
    this.save.emit(value);
  }
}