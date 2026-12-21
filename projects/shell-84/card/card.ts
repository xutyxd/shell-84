import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { S84Color, s84ColorClass } from '@xutyxd/shell-84/core';

/**
 * - `raised`: molded cartridge housing with bevel and hard shadow (default).
 * - `well`: recessed deck well, for content inside another card.
 * - `outlined`: flat housing with only the 1px seam.
 */
export type S84CardAppearance = 'raised' | 'well' | 'outlined';

/**
 * Cartridge card.
 *
 *   <s84-card>
 *     <s84-card-header><s84-led /> SYS.01 // AUTH <span s84CardMeta>SLOT A</span></s84-card-header>
 *     <s84-card-content>
 *       <h2 s84CardTitle>Molded Cartridge Housing</h2>
 *       <p s84CardSubtitle>…</p>
 *     </s84-card-content>
 *     <s84-card-actions align="end"><button s84-button>Rotate Seed</button></s84-card-actions>
 *   </s84-card>
 */
@Component({
  selector: 's84-card, a[s84-card], button[s84-card]',
  exportAs: 's84Card',
  template: '<ng-content />',
  styleUrl: 'card.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"s84-card s84-card--" + appearance()',
    '[class.s84-card--interactive]': 'interactive()',
  },
})
export class S84Card {
  readonly appearance = input<S84CardAppearance>('raised');
  /** Hover, focus and press feedback for clickable cards. Implied on `a` and `button` hosts. */
  readonly interactive = input(false, { transform: booleanAttribute });
}

/** Silkscreen strip on top of a card. Give it a color for alert headers. */
@Component({
  selector: 's84-card-header',
  template: '<ng-content />',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
})
export class S84CardHeader {
  readonly color = input<S84Color | null>(null);
  protected readonly classes = computed(() => {
    const color = this.color();
    return `s84-card-header ${color ? `s84-card-header--colored ${s84ColorClass(color)}` : ''}`;
  });
}

/** Main body of a card. */
@Directive({ selector: 's84-card-content', host: { class: 's84-card-content' } })
export class S84CardContent {}

/** Bottom strip with the card actions. */
@Directive({
  selector: 's84-card-actions',
  host: { '[class]': '"s84-card-actions s84-card-actions--" + align()' },
})
export class S84CardActions {
  readonly align = input<'start' | 'end' | 'between'>('end');
}

/** Headline of a card. */
@Directive({ selector: '[s84CardTitle], s84-card-title', host: { class: 's84-card-title' } })
export class S84CardTitle {}

/** Supporting text under the title. */
@Directive({ selector: '[s84CardSubtitle], s84-card-subtitle', host: { class: 's84-card-subtitle' } })
export class S84CardSubtitle {}

/** Right-aligned metadata inside a card header (`SLOT A`, `TTL 14:52`). */
@Directive({ selector: '[s84CardMeta]', host: { class: 's84-card-meta' } })
export class S84CardMeta {}

export const S84_CARD = [
  S84Card,
  S84CardHeader,
  S84CardContent,
  S84CardActions,
  S84CardTitle,
  S84CardSubtitle,
  S84CardMeta,
] as const;
