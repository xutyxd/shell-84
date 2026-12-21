import { _IdGenerator } from '@angular/cdk/a11y';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { S84Color, s84ColorClass } from '@xutyxd/shell-84/core';

/**
 * Hardware fader built on a native range input (keyboard and screen readers for free).
 *
 *   <s84-slider [min]="0" [max]="60" [step]="5" showValue [displayWith]="minutes" formControlName="ttl" />
 */
@Component({
  selector: 's84-slider',
  exportAs: 's84Slider',
  template: `
    <div class="s84-slider__track">
      <div class="s84-slider__fill"></div>
      @if (showTicks()) {
        <div class="s84-slider__ticks" aria-hidden="true">
          @for (tick of ticks(); track $index) {
            <span class="s84-slider__tick"></span>
          }
        </div>
      }
      <input
        #native
        type="range"
        class="s84-slider__input"
        [id]="id()"
        [min]="min()"
        [max]="max()"
        [step]="step()"
        [value]="value()"
        [disabled]="isDisabled()"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-labelledby]="ariaLabelledby()"
        [attr.aria-valuetext]="showValue() ? displayValue() : null"
        (input)="onInput($event)"
        (change)="valueCommitted.emit(value())"
        (blur)="onTouched()"
      />
    </div>
    @if (showValue()) {
      <output class="s84-slider__value" [attr.for]="id()">{{ displayValue() }}</output>
    }
  `,
  styleUrl: 'slider.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => S84Slider), multi: true }],
  host: {
    '[class]': '"s84-slider " + colorClass()',
    '[class.s84-slider--disabled]': 'isDisabled()',
    '[style.--s84-slider-percent]': 'percent()',
    '[attr.id]': 'null',
  },
})
export class S84Slider implements ControlValueAccessor {
  private readonly native = viewChild.required<ElementRef<HTMLInputElement>>('native');

  readonly id = input(inject(_IdGenerator).getId('s84-slider-'));
  readonly value = model(0);
  readonly min = input(0, { transform: numberAttribute });
  readonly max = input(100, { transform: numberAttribute });
  readonly step = input(1, { transform: numberAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows the current value as a readout next to the fader. */
  readonly showValue = input(false, { transform: booleanAttribute });
  /** Draws a tick for every step (up to 50). */
  readonly showTicks = input(false, { transform: booleanAttribute });
  readonly displayWith = input<(value: number) => string>((value) => `${value}`);
  readonly color = input<S84Color>('primary');
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string | null>(null, { alias: 'aria-labelledby' });
  /** Emits when the user releases the thumb. */
  readonly valueCommitted = output<number>();

  private readonly cvaDisabled = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly colorClass = computed(() => s84ColorClass(this.color()));
  protected readonly displayValue = computed(() => this.displayWith()(this.value()));
  protected readonly percent = computed(() => {
    const range = this.max() - this.min();
    return range > 0 ? Math.max(0, Math.min(1, (this.value() - this.min()) / range)) : 0;
  });
  protected readonly ticks = computed(() => {
    const count = Math.floor((this.max() - this.min()) / this.step()) + 1;
    return Array.from({ length: Math.min(Math.max(count, 0), 51) });
  });

  private onChange: (value: number) => void = () => {};
  protected onTouched: () => void = () => {};

  focus(options?: FocusOptions): void {
    this.native().nativeElement.focus(options);
  }

  writeValue(value: number | null): void {
    this.value.set(Number(value ?? this.min()));
  }
  registerOnChange(fn: (value: number) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.cvaDisabled.set(disabled);
  }

  protected onInput(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.value.set(value);
    this.onChange(value);
  }
}
