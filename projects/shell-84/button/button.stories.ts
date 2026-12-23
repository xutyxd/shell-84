import { moduleMetadata } from '@storybook/angular-vite';
import { S84Button, S84IconButton } from '@xutyxd/shell-84/button';
import { S84Icon } from '@xutyxd/shell-84/icon';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Button',
  component: S84Button,
  subcomponents: { S84IconButton },
  decorators: [moduleMetadata({ imports: [S84Button, S84IconButton, S84Icon] })],
  argTypes: {
    appearanceInput: {
      name: 's84-button',
      control: 'select',
      options: ['keycap', 'filled', 'tonal', 'outlined', 'text'],
    },
    color: { control: 'select', options: ['primary', 'secondary', 'tertiary', 'error', 'neutral'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  args: { appearanceInput: 'filled', color: 'primary', size: 'md', disabled: false, mono: false, block: false },
  parameters: {
    docs: {
      description: {
        component:
          'Keycaps with mechanical press: they drop 2px and the hard offset shadow collapses. ' +
          'Import from `@xutyxd/shell-84/button`.',
      },
    },
  },
});

export const Playground = meta.story({
  render: (args) => ({
    props: args,
    template: `<button [s84-button]="appearanceInput" [color]="color" [size]="size" [disabled]="disabled"
      [mono]="mono" [block]="block">Sign In to Console</button>`,
  }),
});

export const Appearances = meta.story({
  render: () => ({
    template: `
      <div class="s84-story-row">
        <button s84-button>Keep Active</button>
        <button s84-button="filled">Create Identity</button>
        <button s84-button="tonal" color="secondary"><s84-icon>passkey</s84-icon> Continue with Passkey</button>
        <button s84-button="tonal" color="error">Revoke Session</button>
        <button s84-button="outlined">Outlined</button>
        <button s84-button="text">Reset passphrase</button>
      </div>`,
  }),
});

export const Colors = meta.story({
  render: () => ({
    template: `
      <div class="s84-story-stack">
        @for (appearance of ['filled', 'tonal', 'outlined', 'text']; track appearance) {
          <div class="s84-story-row">
            @for (color of ['primary', 'secondary', 'tertiary', 'error', 'neutral']; track color) {
              <button [s84-button]="appearance" [color]="color">{{ color }}</button>
            }
          </div>
        }
      </div>`,
  }),
});

export const SizesAndMono = meta.story({
  name: 'Sizes & mono labels',
  render: () => ({
    template: `
      <div class="s84-story-stack">
        <div class="s84-story-row">
          <button s84-button="filled" size="sm">Small</button>
          <button s84-button="filled">Medium</button>
          <button s84-button="filled" size="lg">Large</button>
        </div>
        <div class="s84-story-row">
          <button s84-button mono>GitHub</button>
          <button s84-button mono>Google</button>
          <button s84-button mono>OIDC-SSO</button>
          <button s84-button="tonal" color="error" size="sm" mono>Revoke</button>
          <button s84-button size="sm" mono>Resend code</button>
        </div>
      </div>`,
  }),
});

export const IconButtons = meta.story({
  name: 'Icon buttons',
  render: () => ({
    template: `
      <div class="s84-story-row">
        <button s84-icon-button aria-label="Reveal secret"><s84-icon>visibility</s84-icon></button>
        <button s84-icon-button aria-label="Copy secret"><s84-icon>content_copy</s84-icon></button>
        <button s84-icon-button="filled" aria-label="Add"><s84-icon>add</s84-icon></button>
        <button s84-icon-button="tonal" color="error" aria-label="Delete"><s84-icon>delete</s84-icon></button>
        <button s84-icon-button="text" aria-label="Close"><s84-icon>close</s84-icon></button>
        <button s84-icon-button size="sm" aria-label="More"><s84-icon>more_vert</s84-icon></button>
      </div>`,
  }),
});

export const States = meta.story({
  render: () => ({
    template: `
      <div class="s84-story-row">
        <button s84-button="filled" disabled>Disabled</button>
        <button s84-button disabled>Disabled keycap</button>
        <a s84-button="text" href="#" disabled>Disabled link</a>
        <button s84-button="filled" block>Block (full width)</button>
      </div>`,
  }),
});
