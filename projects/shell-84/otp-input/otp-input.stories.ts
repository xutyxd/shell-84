import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { moduleMetadata } from '@storybook/angular-vite';
import { S84_FORM_FIELD_DIRECTIVES } from '@xutyxd/shell-84/form-field';
import { S84OtpInput } from '@xutyxd/shell-84/otp-input';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/OTP input',
  component: S84OtpInput,
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, S84OtpInput, ...S84_FORM_FIELD_DIRECTIVES] })],
  parameters: {
    docs: {
      description: {
        component:
          'One-time code counter: digit cells grouped like a tape counter. Handles typing, paste, ' +
          'arrows, backspace and SMS autofill. Import from `@xutyxd/shell-84/otp-input`.',
      },
    },
  },
});

export const InFormField = meta.story({
  name: 'In a form field',
  render: () => ({
    props: { code: new FormControl('', [Validators.required, Validators.minLength(6)]), done: '' },
    template: `
      <s84-form-field style="max-width: 420px">
        <s84-label>TOTP-DECK // Verification code</s84-label>
        <s84-otp-input [formControl]="code" (completed)="done = $event" />
        <s84-hint>Six digits from your authenticator app.</s84-hint>
        <s84-error>Enter all six digits.</s84-error>
      </s84-form-field>
      <p class="s84-code-sm">value: {{ code.value }} · completed: {{ done }}</p>`,
  }),
});

export const Alphanumeric = meta.story({
  render: () => ({
    template: `
      <s84-form-field style="max-width: 520px">
        <s84-label>REC-01 // Recovery code</s84-label>
        <s84-otp-input mode="alphanumeric" [length]="8" [groupSize]="4" />
      </s84-form-field>`,
  }),
});
