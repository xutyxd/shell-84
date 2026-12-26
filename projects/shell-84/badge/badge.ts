import { _IdGenerator, AriaDescriber } from '@angular/cdk/a11y';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  OnDestroy,
  Renderer2,
  ViewEncapsulation,
} from '@angular/core';
import { S84Color, s84ColorClass } from '@xutyxd/shell-84/core';

/** Indicator LED. `off` renders an unlit lamp. */
@Component({
  selector: 's84-led',
  template: '',
  styleUrl: 'badge.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[class]': '"s84-led " + (color() === "off" ? "s84-led--off" : colorClass())',
  },
})
export class S84Led {
  readonly color = input<S84Color | 'off'>('primary');
  protected readonly colorClass = computed(() => s84ColorClass(this.color() as S84Color));
}

/**
 * Status pill with an indicator LED, as in `CURRENT SESSION` or `EXPIRING 04M`.
 *
 *   <s84-badge color="tertiary">Expiring</s84-badge>
 */
@Component({
  selector: 's84-badge',
  exportAs: 's84Badge',
  imports: [S84Led],
  template: `
    @if (led()) {
      <s84-led [color]="color()" />
    }
    <span class="s84-badge__label"><ng-content /></span>
  `,
  styleUrl: 'badge.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"s84-badge " + colorClass()',
  },
})
export class S84Badge {
  readonly color = input<S84Color>('primary');
  /** Shows the indicator LED. */
  readonly led = input(true, { transform: booleanAttribute });
  protected readonly colorClass = computed(() => s84ColorClass(this.color()));
}

/** Loads the badge styles for the `s84Badge` directive, which has no template of its own. */
@Component({
  template: '',
  styleUrl: 'badge.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Without it Angular takes every style loader for the same component, and only loads the first
  host: { 's84-badge-styles': '' },
})
export class S84BadgeStyles {}

export type S84BadgePosition = 'above after' | 'above before' | 'below after' | 'below before';

/**
 * Count or dot attached to the corner of an element.
 *
 *   <button s84-icon-button aria-label="Alerts" [s84Badge]="3"><s84-icon>notifications</s84-icon></button>
 *   <s84-icon s84Badge s84BadgeColor="primary">devices</s84-icon>   (empty content → dot)
 */
@Directive({
  selector: '[s84Badge]',
  exportAs: 's84BadgeDirective',
  host: { class: 's84-badge-host' },
})
export class S84BadgeDirective implements OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);
  private readonly describer = inject(AriaDescriber);
  private readonly element: HTMLElement = this.renderer.createElement('span');
  private describedBy = '';

  readonly content = input<string | number | null | undefined>(undefined, { alias: 's84Badge' });
  readonly color = input<S84Color>('error', { alias: 's84BadgeColor' });
  readonly position = input<S84BadgePosition>('above after', { alias: 's84BadgePosition' });
  readonly hidden = input(false, { alias: 's84BadgeHidden', transform: booleanAttribute });
  /** Text announced to assistive technology, e.g. "3 unread alerts". */
  readonly description = input('', { alias: 's84BadgeDescription' });

  constructor() {
    inject(_CdkPrivateStyleLoader).load(S84BadgeStyles);
    this.element.id = inject(_IdGenerator).getId('s84-badge-content-');
    this.element.setAttribute('aria-hidden', 'true');
    this.renderer.appendChild(this.host.nativeElement, this.element);

    effect(() => {
      const content = this.content();
      const text = content == null ? '' : String(content).trim();
      const [vertical, horizontal] = this.position().split(' ');
      this.element.textContent = text;
      this.element.className = [
        's84-badge-indicator',
        s84ColorClass(this.color()),
        `s84-badge-indicator--${vertical}`,
        `s84-badge-indicator--${horizontal}`,
        text ? '' : 's84-badge-indicator--dot',
        this.hidden() ? 's84-badge-indicator--hidden' : '',
      ].join(' ');
    });

    effect(() => {
      const description = this.description();
      if (this.describedBy) this.describer.removeDescription(this.host.nativeElement, this.describedBy);
      this.describedBy = description;
      if (description) this.describer.describe(this.host.nativeElement, description);
    });
  }

  ngOnDestroy(): void {
    if (this.describedBy) this.describer.removeDescription(this.host.nativeElement, this.describedBy);
    this.element.remove();
  }
}
