import { moduleMetadata } from '@storybook/angular-vite';
import { S84Icon } from '@xutyxd/shell-84/icon';
import { S84_TABS, S84TabGroup, S84Tab, S84TabNavBar, S84TabLink } from '@xutyxd/shell-84/tabs';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Tabs',
  component: S84TabGroup,
  subcomponents: { S84Tab, S84TabNavBar, S84TabLink },
  decorators: [moduleMetadata({ imports: [...S84_TABS, S84Icon] })],
  parameters: {
    docs: {
      description: {
        component:
          'Deck tabs: the selected one is a raised keycap. `s84-tab-group` for in-page panels, ' +
          '`nav[s84-tab-nav-bar]` + `a[s84-tab-link]` for routes. Import `S84_TABS` from `@xutyxd/shell-84/tabs`.',
      },
    },
  },
});

export const Group = meta.story({
  render: () => ({
    props: { index: 0 },
    template: `
      <s84-tab-group [(selectedIndex)]="index" aria-label="Account settings">
        <span s84TabGroupAside>AAL2 VERIFIED</span>
        <s84-tab label="01 // Security & sessions"><p>Passkeys, hardware keys and active sessions.</p></s84-tab>
        <s84-tab label="02 // Profile traits"><p>Name, email and locale.</p></s84-tab>
        <s84-tab>
          <ng-template s84TabLabel><s84-icon>key</s84-icon> 03 // API keys</ng-template>
          <ng-template s84TabContent><p>Rendered only when selected.</p></ng-template>
        </s84-tab>
        <s84-tab label="04 // Billing" disabled><p>Billing</p></s84-tab>
      </s84-tab-group>`,
  }),
});

export const Stretched = meta.story({
  render: () => ({
    template: `
      <s84-tab-group stretch style="max-width: 420px">
        <s84-tab label="Sign in"><p>Sign-in form</p></s84-tab>
        <s84-tab label="Register"><p>Registration form</p></s84-tab>
      </s84-tab-group>`,
  }),
});

export const NavBar = meta.story({
  name: 'Nav bar',
  render: () => ({
    props: { active: 'security' },
    template: `
      <nav s84-tab-nav-bar aria-label="Account">
        @for (link of ['security', 'profile', 'keys']; track link) {
          <a s84-tab-link href="#" [active]="active === link" (click)="$event.preventDefault(); active = link">{{ link }}</a>
        }
      </nav>`,
  }),
});
