import { moduleMetadata } from '@storybook/angular-vite';
import { S84Button, S84IconButton } from '@xutyxd/shell-84/button';
import { S84Divider } from '@xutyxd/shell-84/divider';
import { S84Icon } from '@xutyxd/shell-84/icon';
import {
  S84_MENU,
  S84Menu,
  S84MenuItem,
  S84MenuItemCheckbox,
  S84MenuItemRadio,
  S84MenuTrigger,
  S84ContextMenuTrigger,
} from '@xutyxd/shell-84/menu';
import preview from '../.storybook/preview';

const meta = preview.meta({
  title: 'Components/Menu',
  component: S84Menu,
  subcomponents: {
    S84MenuItem,
    S84MenuItemCheckbox,
    S84MenuItemRadio,
    S84MenuTrigger,
    S84ContextMenuTrigger,
  },
  decorators: [moduleMetadata({ imports: [...S84_MENU, S84Button, S84IconButton, S84Icon, S84Divider] })],
  parameters: {
    docs: {
      description: {
        component:
          'Menus on `@angular/cdk/menu`: declare `s84-menu` in an `ng-template` and open it with ' +
          '`[s84MenuTriggerFor]` or `[s84ContextMenuTriggerFor]`. Submenus, checkbox and radio items included. ' +
          'Import `S84_MENU` from `@xutyxd/shell-84/menu`.',
      },
    },
  },
});

export const Basic = meta.story({
  render: () => ({
    props: { notify: true, scheme: 'system' },
    template: `
      <div class="s84-story-row">
        <button s84-button [s84MenuTriggerFor]="actions"><s84-icon>more_horiz</s84-icon> Key actions</button>
      </div>
      <ng-template #actions>
        <s84-menu>
          <div s84MenuHeader>KEY // YubiKey 5C</div>
          <button s84-menu-item><s84-icon>edit</s84-icon> Rename <span s84MenuItemMeta>⌘R</span></button>
          <button s84-menu-item [s84MenuTriggerFor]="more"><s84-icon>tune</s84-icon> Preferences</button>
          <button s84-menu-item disabled><s84-icon>sync</s84-icon> Re-register</button>
          <s84-divider />
          <button s84-menu-item color="error"><s84-icon>delete</s84-icon> Remove key</button>
        </s84-menu>
      </ng-template>
      <ng-template #more>
        <s84-menu>
          <button s84-menu-item-checkbox [checked]="notify" (triggered)="notify = !notify">Notify on use</button>
          <s84-divider />
          <div s84MenuGroup>
            @for (s of ['light', 'dark', 'system']; track s) {
              <button s84-menu-item-radio [checked]="scheme === s" (triggered)="scheme = s">{{ s }}</button>
            }
          </div>
        </s84-menu>
      </ng-template>`,
  }),
});

export const ContextMenu = meta.story({
  name: 'Context menu',
  render: () => ({
    template: `
      <div [s84ContextMenuTriggerFor]="ctx" tabindex="0"
        style="display: grid; place-items: center; height: 160px; border: 1px dashed var(--s84-outline); border-radius: var(--s84-radius-md)">
        Right-click here
      </div>
      <ng-template #ctx>
        <s84-menu>
          <button s84-menu-item><s84-icon>content_copy</s84-icon> Copy session id</button>
          <button s84-menu-item color="error"><s84-icon>logout</s84-icon> Revoke</button>
        </s84-menu>
      </ng-template>`,
  }),
});
