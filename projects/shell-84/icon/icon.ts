import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  numberAttribute,
  ViewEncapsulation,
} from '@angular/core';

/**
 * Material Symbols Outlined glyph, by ligature name.
 *
 *   <s84-icon>content_copy</s84-icon>
 *   <s84-icon fill size="16" aria-label="Verified">verified</s84-icon>
 */
@Component({
  selector: 's84-icon',
  exportAs: 's84Icon',
  template: '<ng-content />',
  styleUrl: 'icon.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 's84-icon',
    translate: 'no',
    '[attr.aria-hidden]': 'ariaLabel() ? null : "true"',
    '[attr.role]': 'ariaLabel() ? "img" : null',
    '[attr.aria-label]': 'ariaLabel()',
    '[style.font-size.px]': 'size()',
    '[style.font-variation-settings]': 'variation()',
  },
})
export class S84Icon {
  /** Filled glyph variant. */
  readonly fill = input(false, { transform: booleanAttribute });
  /** Stroke weight, 100–700. */
  readonly weight = input(400, { transform: numberAttribute });
  /** Size in px. Defaults to the surrounding context (20px standalone). */
  readonly size = input<number | undefined, unknown>(undefined, {
    transform: (v: unknown) => (v == null || v === '' ? undefined : numberAttribute(v)),
  });
  /** Accessible label. Without it the icon is decorative and hidden from assistive tech. */
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });

  protected readonly variation = computed(
    () => `'FILL' ${this.fill() ? 1 : 0}, 'wght' ${this.weight()}, 'GRAD' 0, 'opsz' 24`,
  );
}
