import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { moduleMetadata } from '@storybook/angular-vite';
import { S84Button } from '@xutyxd/shell-84/button';
import { S84_FORM_FIELD_DIRECTIVES } from '@xutyxd/shell-84/form-field';
import { S84Input } from '@xutyxd/shell-84/input';
import { S84_STEPPER, S84Stepper, S84Step } from '@xutyxd/shell-84/stepper';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Stepper',
  component: S84Stepper,
  subcomponents: { S84Step },
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, ...S84_STEPPER, ...S84_FORM_FIELD_DIRECTIVES, S84Input, S84Button] })],
  parameters: {
    docs: {
      description: {
        component:
          'Wizard on a step tape, built on `@angular/cdk/stepper` (same API as `mat-stepper`: `linear`, ' +
          '`stepControl`, `optional`, `editable`). Import `S84_STEPPER` from `@xutyxd/shell-84/stepper`.',
      },
    },
  },
});

export const Linear = meta.story({
  render: () => ({
    props: {
      account: new FormGroup({ name: new FormControl('', Validators.required) }),
      email: new FormGroup({ email: new FormControl('', [Validators.required, Validators.email]) }),
    },
    template: `
      <s84-stepper linear label="Reg-deck" style="max-width: 520px">
        <s84-step [stepControl]="account" label="Account">
          <form [formGroup]="account" class="s84-story-stack" style="padding-top: 16px">
            <s84-form-field>
              <s84-label>ID-01 // Operator name</s84-label>
              <input s84Input formControlName="name" />
              <s84-error>Required.</s84-error>
            </s84-form-field>
            <div class="s84-story-row"><button s84-button="filled" s84StepperNext>Continue</button></div>
          </form>
        </s84-step>
        <s84-step [stepControl]="email" label="Email">
          <form [formGroup]="email" class="s84-story-stack" style="padding-top: 16px">
            <s84-form-field>
              <s84-label>ID-02 // Work email</s84-label>
              <input s84Input type="email" formControlName="email" />
              <s84-error>Enter a valid email.</s84-error>
            </s84-form-field>
            <div class="s84-story-row">
              <button s84-button s84StepperPrevious>Back</button>
              <button s84-button="filled" s84StepperNext>Continue</button>
            </div>
          </form>
        </s84-step>
        <s84-step label="Passkey" optional>
          <p>Register a passkey now or later from settings.</p>
          <div class="s84-story-row"><button s84-button s84StepperPrevious>Back</button></div>
        </s84-step>
      </s84-stepper>`,
  }),
});

export const Vertical = meta.story({
  render: () => ({
    template: `
      <s84-stepper orientation="vertical" style="max-width: 420px">
        <s84-step label="Verify email"><p>Code sent.</p><button s84-button s84StepperNext>Next</button></s84-step>
        <s84-step label="Set passphrase"><p>12+ characters.</p><button s84-button s84StepperNext>Next</button></s84-step>
        <s84-step label="Done"><p>All set.</p></s84-step>
      </s84-stepper>`,
  }),
});
