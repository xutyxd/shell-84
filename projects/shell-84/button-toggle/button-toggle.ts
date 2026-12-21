import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export class S84ButtonToggleChange<T = unknown> {
  constructor(
    readonly source: S84ButtonToggle<T>,
    readonly value: T | T[] | null,
  ) {}
}

/**
 * Segmented row of keycaps, single or multiple selection.
 *
 *   <s84-button-toggle-group [(value)]="range" aria-label="Range">
 *     <s84-button-toggle value="24h">24H</s84-button-toggle>
 *     <s84-button-toggle value="7d">7D</s84-button-toggle>
 *   </s84-button-toggle-group>
 */
@Component({
  selector: 's84-button-toggle-group',
  exportAs: 's84ButtonToggleGroup',
  template: '<ng-content />',
  styleUrl: 'button-toggle.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => S84ButtonToggleGroup), multi: true },
  ],
  host: {
    role: 'group',
    class: 's84-button-toggle-group',
    '[class.s84-button-toggle-group--vertical]': 'vertical()',
    '[class.s84-button-toggle-group--mono]': 'mono()',
    '[attr.aria-disabled]': 'isDisabled()',
  },
})
export class S84ButtonToggleGroup<T = unknown> implements ControlValueAccessor {
  /** Selected value; an array in `multiple` mode. */
  readonly value = model<T | T[] | null>(null);
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly vertical = input(false, { transform: booleanAttribute });
  /** Silkscreen labels (uppercase monospace). */
  readonly mono = input(false, { transform: booleanAttribute });
  readonly change = output<S84ButtonToggleChange<T>>();

  private readonly cvaDisabled = signal(false);
  readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  private onChange: (value: T | T[] | null) => void = () => {};
  onTouched: () => void = () => {};

  isSelected(value: T): boolean {
    const current = this.value();
    return this.multiple() ? Array.isArray(current) && current.includes(value) : current === value;
  }

  toggle(toggle: S84ButtonToggle<T>): void {
    const value = toggle.value();
    let next: T | T[] | null;
    if (this.multiple()) {
      const current = Array.isArray(this.value()) ? (this.value() as T[]) : [];
      next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    } else {
      next = value;
    }
    this.value.set(next);
    this.onChange(next);
    this.change.emit(new S84ButtonToggleChange(toggle, next));
  }

  writeValue(value: T | T[] | null): void {
    this.value.set(value);
  }
  registerOnChange(fn: (value: T | T[] | null) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.cvaDisabled.set(disabled);
  }
}

/** One keycap of a `s84-button-toggle-group`. */
@Component({
  selector: 's84-button-toggle',
  exportAs: 's84ButtonToggle',
  template: `
    <button
      type="button"
      class="s84-button-toggle__button"
      [disabled]="isDisabled()"
      [attr.aria-pressed]="selected()"
      [attr.aria-label]="ariaLabel()"
      (click)="group.toggle(this)"
      (blur)="group.onTouched()"
    >
      <ng-content />
    </button>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 's84-button-toggle',
    '[class.s84-button-toggle--selected]': 'selected()',
  },
})
export class S84ButtonToggle<T = unknown> {
  protected readonly group = inject<S84ButtonToggleGroup<T>>(S84ButtonToggleGroup);
  readonly value = input<T>(undefined as T);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });

  readonly selected = computed(() => this.group.isSelected(this.value()));
  protected readonly isDisabled = computed(() => this.disabled() || this.group.isDisabled());
}

export const S84_BUTTON_TOGGLE = [S84ButtonToggleGroup, S84ButtonToggle] as const;
