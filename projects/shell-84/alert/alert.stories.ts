import { moduleMetadata } from '@storybook/angular-vite';
import { S84Alert } from '@xutyxd/shell-84/alert';
import { S84Button } from '@xutyxd/shell-84/button';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Alert',
  component: S84Alert,
  decorators: [moduleMetadata({ imports: [S84Alert, S84Button] })],
  args: { color: 'secondary', heading: 'Passkey ready', dismissible: false },
  argTypes: { color: { control: 'select', options: ['primary', 'secondary', 'tertiary', 'error', 'neutral'] } },
  parameters: {
    docs: {
      description: {
        component:
          'Inline banner. `error` and `tertiary` use `role="alert"`, the rest `role="status"`. ' +
          'Import from `@xutyxd/shell-84/alert`.',
      },
    },
  },
});

export const Playground = meta.story({
  render: (args) => ({
    props: args,
    template: `<s84-alert [color]="color" [heading]="heading" [dismissible]="dismissible" style="max-width: 520px">
      This device can sign in without a passphrase.</s84-alert>`,
  }),
});

export const Colors = meta.story({
  render: () => ({
    template: `
      <div class="s84-story-stack" style="max-width: 520px">
        <s84-alert color="primary" heading="Identity verified">Your email address is confirmed.</s84-alert>
        <s84-alert color="secondary" heading="Passkey available">Use Touch ID on this Mac to continue.</s84-alert>
        <s84-alert color="tertiary" heading="Rate limited">Too many attempts. Try again in 04:59.</s84-alert>
        <s84-alert color="error" heading="Invalid credentials" dismissible>
          The identifier or passphrase is wrong. Check both and try again.
        </s84-alert>
        <s84-alert color="neutral">Session expires at 18:00 JST.</s84-alert>
      </div>`,
  }),
});
