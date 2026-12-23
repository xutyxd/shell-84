import { moduleMetadata } from '@storybook/angular-vite';
import { S84Button } from '@xutyxd/shell-84/button';
import { S84Icon } from '@xutyxd/shell-84/icon';
import { S84_LIST } from '@xutyxd/shell-84/list';
import { S84_SIDENAV, S84Sidenav, S84SidenavContainer } from '@xutyxd/shell-84/sidenav';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Sidenav',
  component: S84Sidenav,
  subcomponents: { S84SidenavContainer },
  decorators: [moduleMetadata({ imports: [...S84_SIDENAV, ...S84_LIST, S84Button, S84Icon] })],
  args: { mode: 'side', position: 'start' },
  argTypes: {
    mode: { control: 'inline-radio', options: ['side', 'push', 'over'] },
    position: { control: 'inline-radio', options: ['start', 'end'] },
  },
  parameters: {
    docs: {
      description: {
        component:
          'Drawer layout. `side` sits beside the content, `push` shifts it, `over` floats with a scrim ' +
          '(focus trapped, Escape closes). `s84BreakpointMatches()` helps switch modes on narrow screens. ' +
          'Import `S84_SIDENAV` from `@xutyxd/shell-84/sidenav`.',
      },
    },
  },
});

export const Playground = meta.story({
  render: (args) => ({
    props: { ...args, opened: true },
    template: `
      <s84-sidenav-container style="height: 360px; border: 1px solid var(--s84-outline); border-radius: var(--s84-radius-md)">
        <s84-sidenav [mode]="mode" [position]="position" [(opened)]="opened" aria-label="Console">
          <s84-nav-list>
            <div s84Subheader>SYS // Console</div>
            <a s84-list-item href="#" activated><s84-icon s84ListItemIcon>shield</s84-icon><span s84ListItemTitle>Security</span></a>
            <a s84-list-item href="#"><s84-icon s84ListItemIcon>person</s84-icon><span s84ListItemTitle>Profile</span></a>
            <a s84-list-item href="#"><s84-icon s84ListItemIcon>key</s84-icon><span s84ListItemTitle>API keys</span></a>
          </s84-nav-list>
        </s84-sidenav>
        <s84-sidenav-content style="padding: 24px">
          <button s84-button (click)="opened = !opened"><s84-icon>menu</s84-icon> Toggle drawer</button>
          <p>Main content. Mode: <code>{{ mode }}</code></p>
        </s84-sidenav-content>
      </s84-sidenav-container>`,
  }),
});
