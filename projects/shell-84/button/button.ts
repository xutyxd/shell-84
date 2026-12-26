import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { S84Color, s84ColorClass } from '@xutyxd/shell-84/core';

/**
 * - `keycap`: neutral raised key, the default.
 * - `filled`: solid color, for the main action of a view.
 * - `tonal`: pastel container with an accent seam (passkeys, destructive actions).
 * - `outlined`: flat with an accent seam.
 * - `text`: no chassis, for low-emphasis and inline actions.
 */
export type S84ButtonAppearance = 'keycap' | 'filled' | 'tonal' | 'outlined' | 'text';
export type S84ButtonSize = 'sm' | 'md' | 'lg';

@Directive({
  host: {
    '[class]': 'hostClasses()',
    '[attr.disabled]': 'isAnchor || !disabled() ? null : ""',
    '[attr.aria-disabled]': 'isAnchor && disabled() ? "true" : null',
    '[attr.tabindex]': 'isAnchor && disabled() ? -1 : null',
    '(click)': 'haltDisabledEvents($event)',
  },
})
export abstract class S84ButtonBase {
  protected readonly isAnchor =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === 'A';

  abstract readonly appearanceInput: () => S84ButtonAppearance | '';
  readonly color = input<S84Color>('primary');
  readonly size = input<S84ButtonSize>('md');
  readonly disabled = input(false, { transform: booleanAttribute });

  protected abstract readonly baseClass: string;

  readonly appearance = computed(() => this.appearanceInput() || 'keycap');

  protected readonly hostClasses = computed(() =>
    [
      's84-button',
      this.baseClass,
      `s84-button--${this.appearance()}`,
      `s84-button--${this.size()}`,
      this.appearance() === 'keycap' ? 's84-color-neutral' : s84ColorClass(this.color()),
    ].join(' '),
  );

  protected haltDisabledEvents(event: Event): void {
    if (this.isAnchor && this.disabled()) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }
}

/**
 * Keycap button. The attribute value picks the appearance.
 *
 *   <button s84-button>Rotate Seed</button>
 *   <button s84-button="filled" color="primary">Sign In to Console</button>
 *   <a s84-button="text" href="/recovery">Reset passphrase</a>
 */
@Component({
  selector: 'button[s84-button], a[s84-button]',
  exportAs: 's84Button',
  template: '<ng-content />',
  styleUrl: 'button.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.s84-button--mono]': 'mono()',
    '[class.s84-button--block]': 'block()',
  },
})
export class S84Button extends S84ButtonBase {
  readonly appearanceInput = input<S84ButtonAppearance | ''>('', { alias: 's84-button' });
  /** Uppercase monospace silkscreen label, as in `REVOKE` or `GITHUB`. */
  readonly mono = input(false, { transform: booleanAttribute });
  /** Stretches to the width of its container. */
  readonly block = input(false, { transform: booleanAttribute });
  protected readonly baseClass = 's84-button--label';
}

/**
 * Square keycap that only holds an icon. Always give it an `aria-label`.
 *
 *   <button s84-icon-button aria-label="Copy secret"><s84-icon>content_copy</s84-icon></button>
 */
@Component({
  selector: 'button[s84-icon-button], a[s84-icon-button]',
  exportAs: 's84IconButton',
  template: '<ng-content />',
  styleUrl: 'button.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class S84IconButton extends S84ButtonBase {
  readonly appearanceInput = input<S84ButtonAppearance | ''>('', { alias: 's84-icon-button' });
  protected readonly baseClass = 's84-button--icon';
}

/** Class list of a keycap, for components that render as a button without `S84Button`. */
export function s84ButtonClasses(options: {
  appearance?: S84ButtonAppearance;
  size?: S84ButtonSize;
  color?: S84Color;
  icon?: boolean;
}): string {
  const appearance = options.appearance ?? 'keycap';
  return [
    's84-button',
    options.icon ? 's84-button--icon' : 's84-button--label',
    `s84-button--${appearance}`,
    `s84-button--${options.size ?? 'md'}`,
    appearance === 'keycap' ? 's84-color-neutral' : s84ColorClass(options.color ?? 'primary'),
  ].join(' ');
}

/**
 * Loads the keycap styles. Inject `_CdkPrivateStyleLoader` and call `load(_S84ButtonStyles)` from
 * components that use `s84ButtonClasses()`.
 * @docs-private
 */
@Component({
  template: '',
  styleUrl: 'button.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Without it Angular takes every style loader for the same component, and only loads the first
  host: { 's84-button-styles': '' },
})
export class _S84ButtonStyles {}
