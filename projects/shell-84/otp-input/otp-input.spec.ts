import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { S84OtpInput } from './otp-input';

@Component({
  imports: [S84OtpInput, ReactiveFormsModule],
  template: `<s84-otp-input [formControl]="code" (completed)="done = $event" />`,
})
class Host {
  code = new FormControl('');
  done = '';
}

function type(cell: HTMLInputElement, value: string) {
  cell.value = value;
  cell.dispatchEvent(new Event('input'));
}

describe('S84OtpInput', () => {
  it('collects typed digits and emits when complete', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const cells = () => fixture.nativeElement.querySelectorAll('input') as NodeListOf<HTMLInputElement>;
    expect(cells().length).toBe(6);

    for (const [i, digit] of [...'123456'].entries()) {
      type(cells()[i], digit);
      await fixture.whenStable();
    }
    expect(fixture.componentInstance.code.value).toBe('123456');
    expect(fixture.componentInstance.done).toBe('123456');
  });

  it('ignores letters in numeric mode', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    type(fixture.nativeElement.querySelector('input'), 'a');
    await fixture.whenStable();
    expect(fixture.componentInstance.code.value).toBe('');
  });

  it('shows a value written by the form', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.code.setValue('42');
    await fixture.whenStable();
    const values = [...fixture.nativeElement.querySelectorAll('input')].map((c: HTMLInputElement) => c.value);
    expect(values.join('')).toBe('42');
  });
});
