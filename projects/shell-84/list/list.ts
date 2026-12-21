import { CdkListbox, CdkOption } from '@angular/cdk/listbox';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';

const ITEM_TEMPLATE = `
  <ng-content select="[s84ListItemIcon], [s84ListItemAvatar]" />
  <span class="s84-list-item__content">
    <ng-content select="[s84ListItemOverline]" />
    <ng-content select="[s84ListItemTitle]" />
    <ng-content select="[s84ListItemLine]" />
    <ng-content />
  </span>
  <ng-content select="[s84ListItemMeta]" />
`;

/**
 * Plain list of rows.
 *
 *   <s84-list>
 *     <s84-list-item>
 *       <s84-icon s84ListItemIcon>key</s84-icon>
 *       <span s84ListItemTitle>YubiKey 5C NFC</span>
 *       <span s84ListItemLine>Added 2026-11-02</span>
 *       <s84-badge s84ListItemMeta color="secondary">Passkey</s84-badge>
 *     </s84-list-item>
 *   </s84-list>
 */
@Component({
  selector: 's84-list',
  exportAs: 's84List',
  template: '<ng-content />',
  styleUrl: 'list.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 's84-list', role: 'list', '[class.s84-list--dense]': 'dense()' },
})
export class S84List {
  readonly dense = input(false, { transform: booleanAttribute });
}

/** Navigation list: items are links or buttons. Wrap it in `<nav>` or give it an aria-label. */
@Component({
  selector: 's84-nav-list',
  exportAs: 's84NavList',
  template: '<ng-content />',
  styleUrl: 'list.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 's84-list s84-nav-list', '[class.s84-list--dense]': 'dense()' },
})
export class S84NavList {
  readonly dense = input(false, { transform: booleanAttribute });
}

@Component({
  selector: 's84-list-item, a[s84-list-item], button[s84-list-item]',
  exportAs: 's84ListItem',
  template: ITEM_TEMPLATE,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 's84-list-item',
    '[attr.role]': 'interactive ? null : "listitem"',
    '[class.s84-list-item--interactive]': 'interactive',
    '[class.s84-list-item--activated]': 'activated()',
    '[class.s84-list-item--disabled]': 'disabled()',
    '[attr.aria-current]': 'activated() ? "page" : null',
    '[attr.aria-disabled]': 'disabled() || null',
  },
})
export class S84ListItem {
  /** Links and buttons are interactive rows; plain items are list items. */
  protected readonly interactive = ['A', 'BUTTON'].includes(
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName,
  );
  /** Marks the current page in a nav list. */
  readonly activated = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
}

@Directive({ selector: '[s84ListItemIcon]', host: { class: 's84-list-item__icon' } })
export class S84ListItemIcon {}

@Directive({ selector: '[s84ListItemAvatar]', host: { class: 's84-list-item__avatar' } })
export class S84ListItemAvatar {}

@Directive({ selector: '[s84ListItemTitle]', host: { class: 's84-list-item__title' } })
export class S84ListItemTitle {}

@Directive({ selector: '[s84ListItemLine]', host: { class: 's84-list-item__line' } })
export class S84ListItemLine {}

@Directive({ selector: '[s84ListItemOverline]', host: { class: 's84-list-item__overline' } })
export class S84ListItemOverline {}

@Directive({ selector: '[s84ListItemMeta]', host: { class: 's84-list-item__meta' } })
export class S84ListItemMeta {}

/** Silkscreen heading between list groups. */
@Directive({ selector: '[s84Subheader]', host: { class: 's84-list-subheader', role: 'presentation' } })
export class S84ListSubheader {}

/**
 * Keyboard-navigable list of selectable options, built on `@angular/cdk/listbox`.
 * Works with forms (`formControlName`, `ngModel`) or `[(value)]`; the value is always an array.
 *
 *   <s84-selection-list multiple formControlName="scopes" aria-label="Scopes">
 *     <s84-list-option value="read">Read identities</s84-list-option>
 *   </s84-selection-list>
 */
@Component({
  selector: 's84-selection-list',
  exportAs: 's84SelectionList',
  template: '<ng-content />',
  styleUrl: 'list.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: CdkListbox,
      inputs: [
        'cdkListboxValue: value',
        'cdkListboxMultiple: multiple',
        'cdkListboxDisabled: disabled',
        'cdkListboxCompareWith: compareWith',
        'cdkListboxOrientation: orientation',
      ],
      outputs: ['cdkListboxValueChange: valueChange'],
    },
  ],
  host: {
    class: 's84-list s84-selection-list',
    '[class.s84-selection-list--multiple]': 'listbox.multiple',
    '[class.s84-list--dense]': 'dense()',
  },
})
export class S84SelectionList<T = unknown> {
  readonly listbox = inject<CdkListbox<T>>(CdkListbox);
  readonly dense = input(false, { transform: booleanAttribute });
}

/** Option of an `s84-selection-list`: shows a check box (multiple) or an LED (single). */
@Component({
  selector: 's84-list-option',
  exportAs: 's84ListOption',
  template: `
    <span class="s84-list-option__control" aria-hidden="true"></span>
    ${ITEM_TEMPLATE}
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [
    {
      directive: CdkOption,
      inputs: ['cdkOption: value', 'cdkOptionDisabled: disabled', 'cdkOptionTypeaheadLabel: typeaheadLabel'],
    },
  ],
  host: { class: 's84-list-item s84-list-item--interactive s84-list-option' },
})
export class S84ListOption<T = unknown> {
  readonly option = inject<CdkOption<T>>(CdkOption);
}

export const S84_LIST = [
  S84List,
  S84NavList,
  S84ListItem,
  S84ListItemIcon,
  S84ListItemAvatar,
  S84ListItemTitle,
  S84ListItemLine,
  S84ListItemOverline,
  S84ListItemMeta,
  S84ListSubheader,
  S84SelectionList,
  S84ListOption,
] as const;
