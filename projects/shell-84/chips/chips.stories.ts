import { moduleMetadata } from '@storybook/angular-vite';
import {
  S84_CHIPS,
  S84ChipInputEvent,
  S84Chip,
  S84ChipSet,
  S84ChipGrid,
  S84ChipInput,
} from '@xutyxd/shell-84/chips';
import { S84_FORM_FIELD_DIRECTIVES } from '@xutyxd/shell-84/form-field';
import { S84Icon } from '@xutyxd/shell-84/icon';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Chips',
  component: S84Chip,
  subcomponents: { S84ChipSet, S84ChipGrid, S84ChipInput },
  decorators: [moduleMetadata({ imports: [...S84_CHIPS, ...S84_FORM_FIELD_DIRECTIVES, S84Icon] })],
  parameters: {
    docs: {
      description: {
        component:
          'Small keycaps for tags and entered values. `s84-chip-grid` + `[s84ChipInputFor]` is a form-field ' +
          'control for lists of values. Import `S84_CHIPS` from `@xutyxd/shell-84/chips`.',
      },
    },
  },
});

export const ChipSet = meta.story({
  name: 'Chip set',
  render: () => ({
    template: `
      <s84-chip-set aria-label="Factors">
        <s84-chip>Password</s84-chip>
        <s84-chip color="secondary"><s84-icon>passkey</s84-icon> Passkey</s84-chip>
        <s84-chip color="primary">TOTP</s84-chip>
        <s84-chip color="tertiary">Expiring</s84-chip>
        <s84-chip disabled>SMS</s84-chip>
      </s84-chip-set>`,
  }),
});

export const InputGrid = meta.story({
  name: 'Chip input',
  render: () => ({
    props: {
      origins: ['https://bia-deck.io', 'https://console.bia-deck.io'],
      add(event: S84ChipInputEvent) {
        this['origins'] = [...this['origins'], event.value];
        event.clear();
      },
      remove(origin: string) {
        this['origins'] = this['origins'].filter((o: string) => o !== origin);
      },
    } as Record<string, any>,
    template: `
      <s84-form-field style="max-width: 520px">
        <s84-label>CORS-01 // Allowed origins</s84-label>
        <s84-chip-grid #grid>
          @for (o of origins; track o) {
            <s84-chip removable (removed)="remove(o)">{{ o }}</s84-chip>
          }
          <input [s84ChipInputFor]="grid" (chipTokenEnd)="add($event)" placeholder="Add origin…" />
        </s84-chip-grid>
        <s84-hint>Press Enter or comma to add. Backspace selects the last chip.</s84-hint>
      </s84-form-field>`,
  }),
});
