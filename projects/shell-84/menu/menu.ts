import {
  CdkContextMenuTrigger,
  CdkMenu,
  CdkMenuGroup,
  CdkMenuItem,
  CdkMenuItemCheckbox,
  CdkMenuItemRadio,
  CdkMenuTrigger,
} from '@angular/cdk/menu';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { S84Color, s84ColorClass } from '@xutyxd/shell-84/core';
import { S84Icon } from '@xutyxd/shell-84/icon';

/**
 * Menu panel, built on `@angular/cdk/menu`. Declare it inside an `ng-template` and open it with
 * `s84MenuTriggerFor` (or `s84ContextMenuTriggerFor`).
 *
 *   <button s84-button [s84MenuTriggerFor]="actions">Actions</button>
 *   <ng-template #actions>
 *     <s84-menu>
 *       <button s84-menu-item><s84-icon>edit</s84-icon> Rename</button>
 *       <button s84-menu-item [s84MenuTriggerFor]="more">More</button>
 *       <s84-divider />
 *       <button s84-menu-item color="error"><s84-icon>logout</s84-icon> Revoke</button>
 *     </s84-menu>
 *   </ng-template>
 */
@Component({
  selector: 's84-menu',
  exportAs: 's84Menu',
  template: '<ng-content />',
  styleUrl: 'menu.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [{ directive: CdkMenu, outputs: ['closed'] }],
  host: { class: 's84-menu' },
})
export class S84Menu {}

/** Menu entry. Add `[s84MenuTriggerFor]` to open a submenu. */
@Component({
  selector: 'button[s84-menu-item], a[s84-menu-item]',
  exportAs: 's84MenuItem',
  imports: [S84Icon],
  template: `
    <ng-content select="s84-icon" />
    <span class="s84-menu-item__label"><ng-content /></span>
    <ng-content select="[s84MenuItemMeta]" />
    @if (trigger) {
      <s84-icon class="s84-menu-item__submenu" [size]="18">chevron_right</s84-icon>
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: CdkMenuItem,
      inputs: ['cdkMenuItemDisabled: disabled', 'cdkMenuitemTypeaheadLabel: typeaheadLabel'],
      outputs: ['cdkMenuItemTriggered: triggered'],
    },
  ],
  host: { '[class]': 'classes()' },
})
export class S84MenuItem {
  protected readonly trigger = inject(CdkMenuTrigger, { self: true, optional: true });
  readonly color = input<S84Color | null>(null);
  protected readonly classes = computed(
    () => `s84-menu-item ${this.color() ? 's84-menu-item--colored ' + s84ColorClass(this.color()) : ''}`,
  );
}

/** Menu entry with a check mark. */
@Component({
  selector: 'button[s84-menu-item-checkbox]',
  exportAs: 's84MenuItemCheckbox',
  template: `
    <span class="s84-menu-item__check" aria-hidden="true"></span>
    <span class="s84-menu-item__label"><ng-content /></span>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: CdkMenuItemCheckbox,
      inputs: ['cdkMenuItemChecked: checked', 'cdkMenuItemDisabled: disabled'],
      outputs: ['cdkMenuItemTriggered: triggered'],
    },
  ],
  host: { class: 's84-menu-item s84-menu-item--checkbox' },
})
export class S84MenuItemCheckbox {}

/** Menu entry that is one choice of an `s84MenuGroup`. */
@Component({
  selector: 'button[s84-menu-item-radio]',
  exportAs: 's84MenuItemRadio',
  template: `
    <span class="s84-menu-item__led" aria-hidden="true"></span>
    <span class="s84-menu-item__label"><ng-content /></span>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: CdkMenuItemRadio,
      inputs: ['cdkMenuItemChecked: checked', 'cdkMenuItemDisabled: disabled'],
      outputs: ['cdkMenuItemTriggered: triggered'],
    },
  ],
  host: { class: 's84-menu-item s84-menu-item--radio' },
})
export class S84MenuItemRadio {}

/** Groups radio items; only one of them can be checked. */
@Directive({
  selector: '[s84MenuGroup]',
  hostDirectives: [CdkMenuGroup],
  host: { class: 's84-menu-group' },
})
export class S84MenuGroup {}

/** Silkscreen heading inside a menu. */
@Directive({ selector: '[s84MenuHeader]', host: { class: 's84-menu-header', role: 'presentation' } })
export class S84MenuHeader {}

/** Opens a menu on click or keyboard. */
@Directive({
  selector: '[s84MenuTriggerFor]',
  exportAs: 's84MenuTrigger',
  hostDirectives: [
    {
      directive: CdkMenuTrigger,
      inputs: [
        'cdkMenuTriggerFor: s84MenuTriggerFor',
        'cdkMenuPosition: s84MenuPosition',
        'cdkMenuTriggerData: s84MenuTriggerData',
      ],
      outputs: ['cdkMenuOpened: s84MenuOpened', 'cdkMenuClosed: s84MenuClosed'],
    },
  ],
})
export class S84MenuTrigger {
  readonly trigger = inject(CdkMenuTrigger);
}

/** Opens a menu on right click, at the pointer. */
@Directive({
  selector: '[s84ContextMenuTriggerFor]',
  exportAs: 's84ContextMenuTrigger',
  hostDirectives: [
    {
      directive: CdkContextMenuTrigger,
      inputs: [
        'cdkContextMenuTriggerFor: s84ContextMenuTriggerFor',
        'cdkContextMenuTriggerData: s84ContextMenuTriggerData',
        'cdkContextMenuDisabled: s84ContextMenuDisabled',
      ],
      outputs: ['cdkContextMenuOpened: s84ContextMenuOpened', 'cdkContextMenuClosed: s84ContextMenuClosed'],
    },
  ],
})
export class S84ContextMenuTrigger {}

export const S84_MENU = [
  S84Menu,
  S84MenuItem,
  S84MenuItemCheckbox,
  S84MenuItemRadio,
  S84MenuGroup,
  S84MenuHeader,
  S84MenuTrigger,
  S84ContextMenuTrigger,
] as const;
