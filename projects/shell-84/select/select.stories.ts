import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata } from '@storybook/angular-vite';
import { S84Optgroup, S84Option } from '@xutyxd/shell-84/core';
import { S84_FORM_FIELD_DIRECTIVES } from '@xutyxd/shell-84/form-field';
import { S84Select } from '@xutyxd/shell-84/select';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Select',
  component: S84Select,
  subcomponents: { S84Option, S84Optgroup },
  decorators: [
    moduleMetadata({ imports: [ReactiveFormsModule, S84Select, S84Option, S84Optgroup, ...S84_FORM_FIELD_DIRECTIVES] }),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Listbox popup with keyboard navigation and typeahead. Single or `multiple`, groups with `s84-optgroup`, ' +
          'works inside or outside a form field. `s84-option` and `s84-optgroup` come from `@xutyxd/shell-84/core`.',
      },
    },
  },
});

export const Single = meta.story({
  render: () => ({
    props: { region: new FormControl('tyo') },
    template: `
      <s84-form-field style="max-width: 360px">
        <s84-label>NODE-01 // Region</s84-label>
        <s84-select [formControl]="region">
          <s84-optgroup label="Japan">
            <s84-option value="tyo">Tokyo · NODE-TYO-01</s84-option>
            <s84-option value="osa">Osaka · NODE-OSA-02</s84-option>
            <s84-option value="kyo">Kyoto · NODE-KYO-03</s84-option>
          </s84-optgroup>
          <s84-optgroup label="Europe">
            <s84-option value="fra">Frankfurt · NODE-FRA-01</s84-option>
            <s84-option value="mad" disabled>Madrid · maintenance</s84-option>
          </s84-optgroup>
        </s84-select>
      </s84-form-field>
      <p class="s84-code-sm">value: {{ region.value }}</p>`,
  }),
});

export const Multiple = meta.story({
  render: () => ({
    props: { scopes: new FormControl(['openid', 'email']) },
    template: `
      <s84-form-field style="max-width: 360px">
        <s84-label>OAUTH // Scopes</s84-label>
        <s84-select multiple [formControl]="scopes" placeholder="Choose scopes">
          @for (s of ['openid', 'email', 'profile', 'offline_access', 'admin']; track s) {
            <s84-option [value]="s">{{ s }}</s84-option>
          }
        </s84-select>
      </s84-form-field>
      <p class="s84-code-sm">value: {{ scopes.value }}</p>`,
  }),
});

export const Standalone = meta.story({
  render: () => ({
    template: `
      <s84-select aria-label="Page size" value="25" style="width: 120px">
        <s84-option value="10">10</s84-option>
        <s84-option value="25">25</s84-option>
        <s84-option value="50">50</s84-option>
      </s84-select>`,
  }),
});
