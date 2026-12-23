import { ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { moduleMetadata } from '@storybook/angular-vite';
import { S84Button } from '@xutyxd/shell-84/button';
import { S84CopyButton } from '@xutyxd/shell-84/clipboard';
import { S84Option } from '@xutyxd/shell-84/core';
import { S84_FORM_FIELD_DIRECTIVES, S84FormField } from '@xutyxd/shell-84/form-field';
import { S84Icon } from '@xutyxd/shell-84/icon';
import { S84Input, S84PasswordToggle } from '@xutyxd/shell-84/input';
import { S84Select } from '@xutyxd/shell-84/select';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Form field',
  component: S84FormField,
  subcomponents: { S84Input, S84PasswordToggle, S84CopyButton },
  decorators: [
    moduleMetadata({
      imports: [
        ReactiveFormsModule,
        ...S84_FORM_FIELD_DIRECTIVES,
        S84Input,
        S84PasswordToggle,
        S84CopyButton,
        S84Button,
        S84Icon,
        S84Select,
        S84Option,
      ],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Labelled deck well around a control: `s84Input`, `s84-select`, `s84-chip-grid`, `s84-otp-input`… ' +
          'Slots: `s84Prefix`/`s84Suffix` (inside the well), `s84FieldAction` (keycaps beside it), ' +
          '`s84LabelAside` (label row). Import from `@xutyxd/shell-84/form-field`.',
      },
    },
  },
});

export const TextInput = meta.story({
  name: 'Text input',
  render: () => ({
    props: { email: new FormControl('kenji@bia-deck.io', [Validators.required, Validators.email]) },
    template: `
      <s84-form-field style="max-width: 420px">
        <s84-label>ID-01 // Email or identifier</s84-label>
        <input s84Input type="email" [formControl]="email" placeholder="operator@bia-deck.io" />
        <s84-hint>Used to sign in to every console.</s84-hint>
        <s84-error>Enter a valid email address.</s84-error>
      </s84-form-field>`,
  }),
});

export const Password = meta.story({
  name: 'Password with keycaps',
  render: () => ({
    props: { seed: 'JBSWY3DPEHPK3PXP' },
    template: `
      <div class="s84-story-stack" style="max-width: 420px">
        <s84-form-field>
          <s84-label>Key-02 // Passphrase</s84-label>
          <a s84LabelAside href="#">Reset passphrase</a>
          <input s84Input mono type="password" value="walkman-wm2-1983" #pass />
          <button s84PasswordToggle s84FieldAction [for]="pass"></button>
        </s84-form-field>
        <s84-form-field>
          <s84-label>Base32 seed key</s84-label>
          <input s84Input mono type="password" readonly [value]="seed" #secret />
          <button s84PasswordToggle s84FieldAction [for]="secret"></button>
          <button s84FieldAction [s84CopyButton]="seed"></button>
        </s84-form-field>
      </div>`,
  }),
});

export const PrefixSuffix = meta.story({
  name: 'Prefix & suffix',
  render: () => ({
    template: `
      <div class="s84-story-stack" style="max-width: 420px">
        <s84-form-field>
          <s84-label>Search sessions</s84-label>
          <s84-icon s84Prefix>search</s84-icon>
          <input s84Input placeholder="ses_8c19…" />
          <span s84Suffix class="s84-code-sm">⌘K</span>
        </s84-form-field>
        <s84-form-field>
          <s84-label>Notes</s84-label>
          <textarea s84Input rows="3" placeholder="Hardware-manual clarity…"></textarea>
        </s84-form-field>
      </div>`,
  }),
});

export const States = meta.story({
  render: () => ({
    props: {
      required: (() => {
        const c = new FormControl('', Validators.required);
        c.markAsTouched();
        return c;
      })(),
      disabled: new FormControl({ value: 'NODE-TYO-01', disabled: true }),
    },
    template: `
      <div class="s84-story-stack" style="max-width: 420px">
        <s84-form-field>
          <s84-label>ID-02 // Work email</s84-label>
          <input s84Input [formControl]="required" />
          <s84-error>This field is required.</s84-error>
        </s84-form-field>
        <s84-form-field>
          <s84-label>Node</s84-label>
          <input s84Input [formControl]="disabled" />
        </s84-form-field>
      </div>`,
  }),
});

export const WithSelect = meta.story({
  name: 'With select',
  render: () => ({
    props: { region: new FormControl('osa') },
    template: `
      <s84-form-field style="max-width: 420px">
        <s84-label>Region</s84-label>
        <s84-select [formControl]="region" placeholder="Choose a node">
          <s84-option value="tyo">Tokyo · NODE-TYO-01</s84-option>
          <s84-option value="osa">Osaka · NODE-OSA-02</s84-option>
          <s84-option value="kyo">Kyoto · NODE-KYO-03</s84-option>
          <s84-option value="off" disabled>Sapporo · offline</s84-option>
        </s84-select>
      </s84-form-field>
      <p class="s84-code-sm">value: {{ region.value }}</p>`,
  }),
});
