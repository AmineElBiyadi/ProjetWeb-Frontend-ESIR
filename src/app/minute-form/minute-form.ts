import { Component, OnInit, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { map } from 'rxjs';
import { Member, MinuteInput } from '../models/association';

/** What the form emits: the parent adds the association id. */
export type MinuteDraft = Omit<MinuteInput, 'idAssociation'>;

/** "2026-12-12" (value of an <input type="date">) → "12/12/2026" (format expected by the backend). */
export function toMinuteDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

/** Today's local date as "yyyy-mm-dd". */
function today(): string {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

@Component({
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  selector: 'app-minute-form',
  styleUrl: './minute-form.scss',
  templateUrl: './minute-form.html',
})
export class MinuteForm implements OnInit {
  /** Members of the association: the possible voters. */
  readonly members = input.required<Member[]>();
  /** Disables the button while the parent is saving. */
  readonly saving = input(false);

  /** Emitted with the cleaned values when the form is valid and submitted. */
  readonly save = output<MinuteDraft>();
  readonly cancelled = output<void>();

  readonly form = new FormGroup({
    date: new FormControl(today(), { nonNullable: true, validators: [Validators.required] }),
    voterIds: new FormControl<number[]>([], { nonNullable: true, validators: [Validators.required] }),
    // /\S/: at least one character that is not a space.
    content: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/)],
    }),
  });

  readonly voterCount = toSignal(
    this.form.controls.voterIds.valueChanges.pipe(map((ids) => ids.length)),
    { initialValue: 0 },
  );

  ngOnInit(): void {
    // Every member votes by default: the president unticks those who were absent.
    this.form.controls.voterIds.setValue(this.members().map((member) => member.id));
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { date, voterIds, content } = this.form.getRawValue();
    this.save.emit({ date: toMinuteDate(date), content: content.trim(), idVoters: voterIds });
  }
}
