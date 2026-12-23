import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata } from '@storybook/angular-vite';
import {
  S84_DATEPICKER,
  S84Calendar,
  S84Datepicker,
  S84DatepickerInput,
  S84DatepickerToggle,
} from '@xutyxd/shell-84/datepicker';
import { S84_FORM_FIELD_DIRECTIVES } from '@xutyxd/shell-84/form-field';
import { S84Input } from '@xutyxd/shell-84/input';
import preview from '../.storybook/preview';

const today = new Date();
const inDays = (days: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + days);

const meta = preview.meta({
  title: 'Components/Datepicker',
  component: S84Datepicker,
  subcomponents: { S84DatepickerInput, S84DatepickerToggle, S84Calendar },
  decorators: [
    moduleMetadata({ imports: [ReactiveFormsModule, ...S84_DATEPICKER, S84Calendar, S84Input, ...S84_FORM_FIELD_DIRECTIVES] }),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Text input plus popup calendar (month, year and multi-year views, full keyboard support). ' +
          'Dates go through `S84DateAdapter`: the default uses native `Date` and `Intl`; provide your own ' +
          'for other date libraries. Validation errors: `s84DatepickerParse`, `s84DatepickerMin`, ' +
          '`s84DatepickerMax`, `s84DatepickerFilter`. Import from `@xutyxd/shell-84/datepicker`.',
      },
    },
  },
});

export const InFormField = meta.story({
  name: 'In a form field',
  render: () => ({
    props: {
      expires: new FormControl<Date | null>(inDays(30)),
      min: today,
      max: inDays(365),
      weekdays: (d: Date) => d.getDay() !== 0 && d.getDay() !== 6,
    },
    template: `
      <s84-form-field style="max-width: 360px">
        <s84-label>KEY-04 // Token expiry</s84-label>
        <input s84Input [s84DatepickerInput]="picker" [formControl]="expires" [min]="min" [max]="max"
          [s84DatepickerFilter]="weekdays" />
        <s84-datepicker-toggle s84Suffix [for]="picker" />
        <s84-datepicker #picker />
        <s84-hint>Weekdays within the next year.</s84-hint>
        @if (expires.hasError('s84DatepickerParse')) { <s84-error>Not a date.</s84-error> }
        @else if (expires.hasError('s84DatepickerMin')) { <s84-error>Must be in the future.</s84-error> }
        @else if (expires.hasError('s84DatepickerFilter')) { <s84-error>Pick a weekday.</s84-error> }
        @else { <s84-error>Out of range.</s84-error> }
      </s84-form-field>
      <p class="s84-code-sm">value: {{ expires.value?.toDateString() ?? 'null' }}</p>`,
  }),
});

export const KeycapToggle = meta.story({
  name: 'Keycap toggle',
  render: () => ({
    template: `
      <s84-form-field style="max-width: 360px">
        <s84-label>AUD-01 // Audit from</s84-label>
        <input s84Input [s84DatepickerInput]="picker" placeholder="Pick a date" />
        <s84-datepicker-toggle s84FieldAction appearance="keycap" [for]="picker" />
        <s84-datepicker #picker startView="multi-year" />
      </s84-form-field>`,
  }),
});

export const InlineCalendar = meta.story({
  name: 'Inline calendar',
  render: () => ({
    props: { selected: today },
    template: `
      <div style="display: inline-block; border: 1px solid var(--s84-outline); border-radius: var(--s84-radius-md); background: var(--s84-surface-container)">
        <s84-calendar [(selected)]="selected" />
      </div>
      <p class="s84-code-sm">selected: {{ selected?.toDateString() }}</p>`,
  }),
});
