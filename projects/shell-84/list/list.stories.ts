import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { moduleMetadata } from '@storybook/angular-vite';
import { S84Badge } from '@xutyxd/shell-84/badge';
import { S84Icon } from '@xutyxd/shell-84/icon';
import {
  S84_LIST,
  S84List,
  S84ListItem,
  S84SelectionList,
  S84ListOption,
} from '@xutyxd/shell-84/list';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/List',
  component: S84List,
  subcomponents: { S84ListItem, S84SelectionList, S84ListOption },
  decorators: [moduleMetadata({ imports: [ReactiveFormsModule, ...S84_LIST, S84Icon, S84Badge] })],
  parameters: {
    docs: {
      description: {
        component:
          '`s84-list` for rows, `s84-nav-list` for links, `s84-selection-list` (on `@angular/cdk/listbox`) ' +
          'for keyboard-navigable choices bound to forms. Import `S84_LIST` from `@xutyxd/shell-84/list`.',
      },
    },
  },
});

export const Basic = meta.story({
  render: () => ({
    template: `
      <s84-list style="max-width: 520px">
        <div s84Subheader>SEC-02 // Hardware keys</div>
        <s84-list-item>
          <s84-icon s84ListItemIcon>key</s84-icon>
          <span s84ListItemTitle>YubiKey 5C NFC</span>
          <span s84ListItemLine>Registered 2026-11-02 · last used today</span>
          <s84-badge s84ListItemMeta color="secondary">FIDO2</s84-badge>
        </s84-list-item>
        <s84-list-item>
          <s84-icon s84ListItemIcon>fingerprint</s84-icon>
          <span s84ListItemTitle>MacBook Touch ID</span>
          <span s84ListItemLine>Registered 2026-06-14</span>
          <span s84ListItemMeta>PASSKEY</span>
        </s84-list-item>
      </s84-list>`,
  }),
});

export const SelectionList = meta.story({
  name: 'Selection list',
  render: () => ({
    props: { scopes: new FormControl(['identities:read']) },
    template: `
      <div class="s84-story-stack" style="max-width: 420px">
        <s84-selection-list multiple [formControl]="scopes" aria-label="API key scopes">
          <s84-list-option value="identities:read"><span s84ListItemTitle>identities:read</span><span s84ListItemLine>List and read identities</span></s84-list-option>
          <s84-list-option value="identities:write"><span s84ListItemTitle>identities:write</span><span s84ListItemLine>Create and update identities</span></s84-list-option>
          <s84-list-option value="sessions:revoke"><span s84ListItemTitle>sessions:revoke</span><span s84ListItemLine>End sessions</span></s84-list-option>
          <s84-list-option value="admin" disabled><span s84ListItemTitle>admin</span><span s84ListItemLine>Requires owner role</span></s84-list-option>
        </s84-selection-list>
        <s84-selection-list aria-label="Default factor" [value]="['totp']">
          <s84-list-option value="totp">Authenticator app</s84-list-option>
          <s84-list-option value="passkey">Passkey</s84-list-option>
        </s84-selection-list>
        <span class="s84-code-sm">scopes: {{ scopes.value }}</span>
      </div>`,
  }),
});
