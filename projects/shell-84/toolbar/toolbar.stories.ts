import { moduleMetadata } from '@storybook/angular-vite';
import { S84Badge, S84Led } from '@xutyxd/shell-84/badge';
import { S84Button, S84IconButton } from '@xutyxd/shell-84/button';
import { S84Icon } from '@xutyxd/shell-84/icon';
import { S84_TOOLBAR, S84Toolbar } from '@xutyxd/shell-84/toolbar';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Toolbar',
  component: S84Toolbar,
  decorators: [moduleMetadata({ imports: [...S84_TOOLBAR, S84Button, S84IconButton, S84Icon, S84Led, S84Badge] })],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Header and footer strips of the chassis. `[s84ToolbarBrand]` for the wordmark, ' +
          '`[s84ToolbarSpacer]` to push items apart. Import `S84_TOOLBAR` from `@xutyxd/shell-84/toolbar`.',
      },
    },
  },
});

export const Header = meta.story({
  render: () => ({
    template: `
      <s84-toolbar maxWidth="1040px">
        <span s84ToolbarBrand><s84-led /> BIA</span>
        <span class="s84-label-mono">SYS.01 // AUTH</span>
        <span s84ToolbarSpacer></span>
        <s84-badge color="primary">AAL2</s84-badge>
        <button s84-icon-button="text" aria-label="Sign out"><s84-icon>logout</s84-icon></button>
      </s84-toolbar>`,
  }),
});

export const Footer = meta.story({
  render: () => ({
    template: `
      <s84-toolbar position="bottom" maxWidth="1040px">
        <span class="s84-code-sm">BIA-DECK v2.6 · Ory Kratos</span>
        <span s84ToolbarSpacer></span>
        <a s84-button="text" size="sm" href="#">Privacy</a>
        <a s84-button="text" size="sm" href="#">Status</a>
      </s84-toolbar>`,
  }),
});
