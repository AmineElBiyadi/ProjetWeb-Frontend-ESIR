import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MinuteDraft, MinuteForm, toMinuteDate } from './minute-form';
import { Member } from '../models/association';

describe('MinuteForm', () => {
  let fixture: ComponentFixture<MinuteForm>;
  let component: MinuteForm;
  let emitted: MinuteDraft[];
  let cancelled: number;

  const members: Member[] = [
    { id: 2, name: 'Doe', firstname: 'John', age: 23, role: 'President' },
    { id: 3, name: 'Zed', firstname: 'Anna', age: 30, role: '' },
    { id: 4, name: 'Adams', firstname: 'Bob', age: 40, role: 'Treasurer' },
  ];

  async function setup(): Promise<HTMLElement> {
    await TestBed.configureTestingModule({ imports: [MinuteForm] }).compileComponents();
    fixture = TestBed.createComponent(MinuteForm);
    fixture.componentRef.setInput('members', members);
    component = fixture.componentInstance;
    emitted = [];
    cancelled = 0;
    component.save.subscribe((value) => emitted.push(value));
    component.cancelled.subscribe(() => cancelled++);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('should convert an <input type="date"> value to the dd/mm/yyyy format of the backend', () => {
    expect(toMinuteDate('2026-03-04')).toBe('04/03/2026');
  });

  it("should start with today's date and every member as a voter", async () => {
    const element = await setup();
    const now = new Date();

    expect(toMinuteDate(component.form.controls.date.value)).toBe(
      `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()}`,
    );
    expect(component.form.controls.voterIds.value).toEqual([2, 3, 4]);
    expect(element.textContent).toContain('3 of 3 members');
  });

  it('should emit the date as dd/mm/yyyy, the trimmed content and the chosen voters', async () => {
    await setup();
    component.form.setValue({ date: '2026-03-14', voterIds: [2, 4], content: '  Budget voted  ' });

    component.submit();

    expect(emitted).toEqual([{ date: '14/03/2026', content: 'Budget voted', idVoters: [2, 4] }]);
  });

  it('should not emit without content, date or voters', async () => {
    await setup();

    component.form.patchValue({ content: '   ' });
    component.submit();
    expect(component.form.controls.content.hasError('pattern')).toBe(true);

    component.form.patchValue({ content: 'Budget voted', date: '', voterIds: [] });
    component.submit();
    expect(component.form.controls.date.hasError('required')).toBe(true);
    expect(component.form.controls.voterIds.hasError('required')).toBe(true);

    expect(emitted).toEqual([]);
    expect(component.form.controls.content.touched).toBe(true);
  });

  it('should emit cancelled when Cancel is clicked', async () => {
    const element = await setup();
    const cancel = [...element.querySelectorAll('button')].find((b) => b.textContent?.includes('Cancel'));

    cancel!.click();

    expect(cancelled).toBe(1);
    expect(emitted).toEqual([]);
  });
});
