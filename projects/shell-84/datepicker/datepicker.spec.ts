import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { S84_DATEPICKER } from './datepicker';

@Component({
  imports: [ReactiveFormsModule, ...S84_DATEPICKER],
  template: `<input [s84DatepickerInput]="picker" [formControl]="date" [min]="min" /><s84-datepicker #picker />`,
})
class Host {
  date = new FormControl<Date | null>(null);
  min = new Date(2026, 0, 1);
}

describe('S84DatepickerInput', () => {
  async function setup() {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    const type = async (text: string) => {
      input.value = text;
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    return { fixture, input, type, control: fixture.componentInstance.date };
  }

  it('parses typed dates into the form value', async () => {
    const { type, control } = await setup();
    await type('3/15/2026');
    expect(control.value?.getFullYear()).toBe(2026);
    expect(control.value?.getMonth()).toBe(2);
    expect(control.valid).toBe(true);
  });

  it('reports unparseable text and dates before min', async () => {
    const { type, control } = await setup();
    await type('garbage');
    expect(control.hasError('s84DatepickerParse')).toBe(true);
    await type('6/1/2025');
    expect(control.hasError('s84DatepickerMin')).toBe(true);
  });

  it('formats a value written by the form', async () => {
    const { fixture, input, control } = await setup();
    control.setValue(new Date(2026, 11, 24));
    await fixture.whenStable();
    expect(input.value).toContain('2026');
  });
});
