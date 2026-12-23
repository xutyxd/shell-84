import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata } from '@storybook/angular-vite';
import { S84ButtonToggle, S84ButtonToggleGroup } from '@xutyxd/shell-84/button-toggle';
import { S84Checkbox } from '@xutyxd/shell-84/checkbox';
import { S84RadioButton, S84RadioGroup } from '@xutyxd/shell-84/radio';
import { S84SlideToggle } from '@xutyxd/shell-84/slide-toggle';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Selection controls',
  component: S84Checkbox,
  subcomponents: {
    S84RadioGroup,
    S84RadioButton,
    S84SlideToggle,
    S84ButtonToggleGroup,
    S84ButtonToggle,
  },
  decorators: [
    moduleMetadata({
      imports: [
        ReactiveFormsModule,
        S84Checkbox,
        S84RadioGroup,
        S84RadioButton,
        S84SlideToggle,
        S84ButtonToggleGroup,
        S84ButtonToggle,
      ],
    }),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Checkbox, radio, slide toggle and button toggle. All work with reactive and template forms. ' +
          'Entry points: `checkbox`, `radio`, `slide-toggle`, `button-toggle`.',
      },
    },
  },
});

export const Checkboxes = meta.story({
  render: () => ({
    props: { remember: new FormControl(true) },
    template: `
      <div class="s84-story-stack">
        <s84-checkbox [formControl]="remember">Remember this console for 30 days</s84-checkbox>
        <s84-checkbox [indeterminate]="true">Some scopes granted</s84-checkbox>
        <s84-checkbox color="secondary" [checked]="true">Use passkey by default</s84-checkbox>
        <s84-checkbox disabled>Disabled</s84-checkbox>
        <s84-checkbox labelPosition="before">Label before</s84-checkbox>
        <span class="s84-code-sm">remember: {{ remember.value }}</span>
      </div>`,
  }),
});

export const Radios = meta.story({
  render: () => ({
    props: { method: new FormControl('totp') },
    template: `
      <div class="s84-story-stack">
        <s84-radio-group [formControl]="method" aria-label="Second factor">
          <s84-radio-button value="totp">Authenticator app (TOTP)</s84-radio-button>
          <s84-radio-button value="passkey">Passkey</s84-radio-button>
          <s84-radio-button value="sms" disabled>SMS (disabled by policy)</s84-radio-button>
        </s84-radio-group>
        <s84-radio-group orientation="horizontal" color="secondary" aria-label="Region" value="jp">
          <s84-radio-button value="jp">JP</s84-radio-button>
          <s84-radio-button value="eu">EU</s84-radio-button>
          <s84-radio-button value="us">US</s84-radio-button>
        </s84-radio-group>
        <span class="s84-code-sm">method: {{ method.value }}</span>
      </div>`,
  }),
});

export const SlideToggles = meta.story({
  name: 'Slide toggles',
  render: () => ({
    template: `
      <div class="s84-story-stack">
        <s84-slide-toggle [checked]="true">Require passkey for admin actions</s84-slide-toggle>
        <s84-slide-toggle color="secondary">Notify on new sign-in</s84-slide-toggle>
        <s84-slide-toggle disabled>Disabled</s84-slide-toggle>
      </div>`,
  }),
});

export const ButtonToggles = meta.story({
  name: 'Button toggles',
  render: () => ({
    props: { scheme: new FormControl('system'), days: new FormControl(['mon', 'wed']) },
    template: `
      <div class="s84-story-stack">
        <s84-button-toggle-group [formControl]="scheme" aria-label="Color scheme">
          <s84-button-toggle value="light">Light</s84-button-toggle>
          <s84-button-toggle value="dark">Dark</s84-button-toggle>
          <s84-button-toggle value="system">System</s84-button-toggle>
        </s84-button-toggle-group>
        <s84-button-toggle-group multiple mono [formControl]="days" aria-label="Days">
          @for (d of ['mon', 'tue', 'wed', 'thu', 'fri']; track d) {
            <s84-button-toggle [value]="d">{{ d }}</s84-button-toggle>
          }
        </s84-button-toggle-group>
        <span class="s84-code-sm">scheme: {{ scheme.value }} · days: {{ days.value }}</span>
      </div>`,
  }),
});
