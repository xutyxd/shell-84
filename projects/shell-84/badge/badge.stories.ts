import { moduleMetadata } from '@storybook/angular-vite';
import { S84Badge, S84BadgeDirective, S84Led } from '@xutyxd/shell-84/badge';
import { S84IconButton } from '@xutyxd/shell-84/button';
import { S84Icon } from '@xutyxd/shell-84/icon';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Badge & LED',
  component: S84Badge,
  subcomponents: { S84Led, S84BadgeDirective },
  decorators: [moduleMetadata({ imports: [S84Badge, S84Led, S84BadgeDirective, S84IconButton, S84Icon] })],
  parameters: {
    docs: {
      description: {
        component:
          '`s84-badge` is a status pill with an LED, `s84-led` a lone indicator and `[s84Badge]` a count ' +
          'or dot on another element. Import from `@xutyxd/shell-84/badge`.',
      },
    },
  },
});

export const StatusPills = meta.story({
  name: 'Status pills',
  render: () => ({
    template: `
      <div class="s84-story-row">
        <s84-badge color="primary">Current</s84-badge>
        <s84-badge color="secondary">Passkey</s84-badge>
        <s84-badge color="tertiary">Expires in 2h</s84-badge>
        <s84-badge color="error">Revoked</s84-badge>
        <s84-badge color="neutral">Idle</s84-badge>
        <s84-badge color="neutral" [led]="false">No LED</s84-badge>
      </div>`,
  }),
});

export const Leds = meta.story({
  name: 'LEDs',
  render: () => ({
    template: `
      <div class="s84-story-row">
        <s84-led color="primary" /> <s84-led color="secondary" /> <s84-led color="tertiary" />
        <s84-led color="error" /> <s84-led color="off" />
      </div>`,
  }),
});

export const CountBadges = meta.story({
  name: 'Count badges',
  render: () => ({
    template: `
      <div class="s84-story-row">
        <button s84-icon-button aria-label="Notifications" s84Badge="3" s84BadgeDescription="3 unread alerts">
          <s84-icon>notifications</s84-icon>
        </button>
        <button s84-icon-button aria-label="Sessions" s84Badge="12" s84BadgeColor="secondary">
          <s84-icon>devices</s84-icon>
        </button>
        <button s84-icon-button aria-label="Mail" s84Badge s84BadgeColor="primary" s84BadgeDescription="New mail">
          <s84-icon>mail</s84-icon>
        </button>
      </div>`,
  }),
});
