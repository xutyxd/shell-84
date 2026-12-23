import { moduleMetadata } from '@storybook/angular-vite';
import { S84Divider } from '@xutyxd/shell-84/divider';
import { S84Icon } from '@xutyxd/shell-84/icon';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Icon & divider',
  component: S84Icon,
  subcomponents: { S84Divider },
  decorators: [moduleMetadata({ imports: [S84Icon, S84Divider] })],
  parameters: {
    docs: {
      description: {
        component:
          'Material Symbols Outlined, shipped inside the package (`@xutyxd/shell-84/fonts.css`). ' +
          'Icons are decorative unless you give them an `aria-label`. Import from `@xutyxd/shell-84/icon` and `@xutyxd/shell-84/divider`.',
      },
    },
  },
  args: { name: 'passkey', fill: false, weight: 400, size: 24 } as Record<string, unknown>,
  argTypes: { weight: { control: { type: 'range', min: 100, max: 700, step: 100 } } },
});

export const Playground = meta.story({
  render: (args) => ({
    props: args,
    template: `<s84-icon [fill]="fill" [weight]="weight" [size]="size">{{ name }}</s84-icon>`,
  }),
});

export const Gallery = meta.story({
  render: () => ({
    props: {
      icons: ['key', 'passkey', 'fingerprint', 'lock', 'lock_open', 'shield', 'verified_user', 'devices',
        'logout', 'refresh', 'content_copy', 'visibility', 'visibility_off', 'mail', 'warning', 'error',
        'check_circle', 'info', 'settings', 'person', 'schedule', 'calendar_month', 'search', 'delete'],
    },
    template: `
      <div class="s84-story-stack">
        <div class="s84-story-row">
          @for (icon of icons; track icon) { <s84-icon [size]="24">{{ icon }}</s84-icon> }
        </div>
        <div class="s84-story-row">
          @for (icon of icons.slice(0, 12); track icon) { <s84-icon fill [size]="24">{{ icon }}</s84-icon> }
        </div>
      </div>`,
  }),
});

export const Dividers = meta.story({
  render: () => ({
    template: `
      <div class="s84-story-stack" style="max-width: 420px">
        <span>Seam</span>
        <s84-divider />
        <span>Strong seam</span>
        <s84-divider strong />
        <div class="s84-story-row" style="height: 32px">
          <span>Left</span><s84-divider vertical /><span>Right</span>
        </div>
      </div>`,
  }),
});
