import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
  ViewEncapsulation,
} from '@angular/core';
import { S84Color, s84ColorClass } from '@xutyxd/shell-84/core';

export type S84ProgressBarMode = 'determinate' | 'indeterminate' | 'buffer' | 'query';

const clamp = (v: number) => Math.max(0, Math.min(100, v || 0));

/**
 * Tape progress bar.
 *
 *   <s84-progress-bar [value]="66" aria-label="Upload" />
 *   <s84-progress-bar mode="indeterminate" />
 */
@Component({
  selector: 's84-progress-bar',
  exportAs: 's84ProgressBar',
  template: `
    @if (mode() === 'buffer') {
      <div class="s84-progress-bar__buffer" [style.width.%]="buffer()"></div>
    }
    <div class="s84-progress-bar__fill" [style.width.%]="determinate() ? value() : null"></div>
  `,
  styleUrl: 'progress-bar.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'progressbar',
    'aria-valuemin': '0',
    'aria-valuemax': '100',
    '[attr.aria-valuenow]': 'determinate() ? value() : null',
    '[class]': '"s84-progress-bar s84-progress-bar--" + mode() + " " + colorClass()',
  },
})
export class S84ProgressBar {
  readonly mode = input<S84ProgressBarMode>('determinate');
  /** 0–100. */
  readonly value = input(0, { transform: (v: unknown) => clamp(numberAttribute(v)) });
  /** 0–100, only for `buffer` mode. */
  readonly buffer = input(0, { transform: (v: unknown) => clamp(numberAttribute(v)) });
  readonly color = input<S84Color>('primary');

  protected readonly determinate = computed(() => this.mode() === 'determinate' || this.mode() === 'buffer');
  protected readonly colorClass = computed(() => s84ColorClass(this.color()));
}
