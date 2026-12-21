import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
  ViewEncapsulation,
} from '@angular/core';
import { S84Color, s84ColorClass } from '@xutyxd/shell-84/core';

/**
 * Segmented tape meter: flow progress (`STEP 02 OF 03`) or passphrase strength.
 *
 *   <s84-meter label="Flow tape // step 02 of 03" valueText="66%" [segments]="3" [value]="2" />
 *   <s84-meter appearance="well" label="Passphrase tape meter" valueText="Strong // 76-bit"
 *              [segments]="4" [value]="3" hint="12+ characters with mixed case." />
 */
@Component({
  selector: 's84-meter',
  exportAs: 's84Meter',
  template: `
    @if (label() || valueText()) {
      <div class="s84-meter__header">
        <span class="s84-meter__label">{{ label() }}</span>
        <span class="s84-meter__value">{{ valueText() }}</span>
      </div>
    }
    <div class="s84-meter__tape" [style.grid-template-columns]="'repeat(' + segments() + ', 1fr)'">
      @for (lit of cells(); track $index) {
        <span class="s84-meter__segment" [class.s84-meter__segment--lit]="lit"></span>
      }
    </div>
    @if (hint()) {
      <span class="s84-meter__hint">{{ hint() }}</span>
    }
  `,
  styleUrl: 'meter.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'meter',
    'aria-valuemin': '0',
    '[attr.aria-valuemax]': 'segments()',
    '[attr.aria-valuenow]': 'value()',
    '[attr.aria-valuetext]': 'valueText() || null',
    '[attr.aria-label]': 'label() || null',
    '[class]': '"s84-meter s84-meter--" + appearance() + " " + colorClass()',
  },
})
export class S84Meter {
  readonly segments = input(3, { transform: (v: unknown) => Math.max(1, numberAttribute(v, 3)) });
  /** Number of lit segments. */
  readonly value = input(0, { transform: (v: unknown) => numberAttribute(v, 0) });
  readonly label = input('');
  /** Readout shown on the right of the label, e.g. `66%` or `STRONG // 76-BIT`. */
  readonly valueText = input('');
  readonly hint = input('');
  readonly color = input<S84Color>('primary');
  /** `plain` sits directly on a surface; `well` draws its own recessed deck well. */
  readonly appearance = input<'plain' | 'well'>('plain');

  protected readonly colorClass = computed(() => s84ColorClass(this.color()));
  protected readonly cells = computed(() =>
    Array.from({ length: this.segments() }, (_, i) => i < Math.round(this.value())),
  );
}
