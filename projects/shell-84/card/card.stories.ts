import { moduleMetadata } from '@storybook/angular-vite';
import { S84Badge } from '@xutyxd/shell-84/badge';
import { S84Button } from '@xutyxd/shell-84/button';
import { S84_CARD, S84Card, S84CardHeader, S84CardActions } from '@xutyxd/shell-84/card';
import { S84Icon } from '@xutyxd/shell-84/icon';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Card',
  component: S84Card,
  subcomponents: { S84CardHeader, S84CardActions },
  decorators: [moduleMetadata({ imports: [...S84_CARD, S84Button, S84Badge, S84Icon] })],
  parameters: {
    docs: {
      description: {
        component:
          'Cartridge cards: `raised` (bevel + hard shadow), `well` (recessed) or `outlined`. ' +
          'Header strip, content and actions slots. Import `S84_CARD` from `@xutyxd/shell-84/card`.',
      },
    },
  },
});

export const Appearances = meta.story({
  render: () => ({
    template: `
      <div class="s84-story-grid">
        @for (appearance of ['raised', 'well', 'outlined']; track appearance) {
          <s84-card [appearance]="appearance">
            <s84-card-content>
              <span s84CardMeta>{{ appearance }}</span>
              <h3 s84CardTitle>Recovery codes</h3>
              <p s84CardSubtitle>8 of 10 codes left. Store them offline.</p>
            </s84-card-content>
          </s84-card>
        }
      </div>`,
  }),
});

export const WithHeaderAndActions = meta.story({
  name: 'Header & actions',
  render: () => ({
    template: `
      <s84-card style="max-width: 460px">
        <s84-card-header>
          <span>SEC-02 // Hardware keys</span>
          <s84-badge color="secondary">2 keys</s84-badge>
        </s84-card-header>
        <s84-card-content>
          <h3 s84CardTitle>YubiKey 5C NFC</h3>
          <p s84CardSubtitle>Registered 2026-11-02 · Last used today</p>
        </s84-card-content>
        <s84-card-actions>
          <button s84-button>Rename</button>
          <button s84-button="tonal" color="error">Remove key</button>
        </s84-card-actions>
      </s84-card>`,
  }),
});

export const ColoredHeader = meta.story({
  name: 'Colored header',
  render: () => ({
    template: `
      <s84-card style="max-width: 460px">
        <s84-card-header color="tertiary">WARN // Rate limit</s84-card-header>
        <s84-card-content>
          <p s84CardSubtitle>Too many attempts. Try again in 04:59.</p>
        </s84-card-content>
      </s84-card>`,
  }),
});

export const Interactive = meta.story({
  render: () => ({
    template: `
      <div class="s84-story-grid">
        <button s84-card interactive>
          <s84-card-content>
            <s84-icon>passkey</s84-icon>
            <h3 s84CardTitle>Add a passkey</h3>
            <p s84CardSubtitle>Sign in with your device.</p>
          </s84-card-content>
        </button>
        <a s84-card interactive href="#">
          <s84-card-content>
            <s84-icon>key</s84-icon>
            <h3 s84CardTitle>Register a hardware key</h3>
            <p s84CardSubtitle>FIDO2 / WebAuthn.</p>
          </s84-card-content>
        </a>
      </div>`,
  }),
});
