import { _IdGenerator } from '@angular/cdk/a11y';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { S84Color, s84ColorClass } from '@xutyxd/shell-84/core';

export class S84RadioChange<T = unknown> {
  constructor(
    readonly source: S84RadioButton<T>,
    readonly value: T,
  ) {}
}

/**
 * Group of radio buttons bound to a single value.
 *
 *   <s84-radio-group formControlName="factor" aria-label="Second factor">
 *     <s84-radio-button value="totp">Authenticator app</s84-radio-button>
 *     <s84-radio-button value="passkey">Passkey</s84-radio-button>
 *   </s84-radio-group>
 */
@Directive({
  selector: 's84-radio-group',
  exportAs: 's84RadioGroup',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => S84RadioGroup), multi: true },
  ],
  host: {
    role: 'radiogroup',
    class: 's84-radio-group',
    '[class.s84-radio-group--horizontal]': 'orientation() === "horizontal"',
  },
})
export class S84RadioGroup<T = unknown> implements ControlValueAccessor {
  readonly value = model<T | null>(null);
  readonly name = input(inject(_IdGenerator).getId('s84-radio-group-'));
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly color = input<S84Color>('primary');
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  readonly change = output<S84RadioChange<T>>();

  private readonly cvaDisabled = signal(false);
  readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());

  private onChange: (value: T | null) => void = () => {};
  onTouched: () => void = () => {};

  select(radio: S84RadioButton<T>): void {
    this.value.set(radio.value());
    this.onChange(radio.value());
    this.change.emit(new S84RadioChange(radio, radio.value()));
  }

  writeValue(value: T | null): void {
    this.value.set(value);
  }
  registerOnChange(fn: (value: T | null) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.cvaDisabled.set(disabled);
  }
}

/** Radio button with an LED that lights up when selected. */
@Component({
  selector: 's84-radio-button',
  exportAs: 's84RadioButton',
  template: `
    <label class="s84-radio__container" [attr.for]="inputId()">
      <span class="s84-radio__ring">
        <input
          #native
          type="radio"
          class="s84-radio__input"
          [id]="inputId()"
          [name]="group?.name() ?? name()"
          [checked]="checked()"
          [disabled]="isDisabled()"
          [required]="group?.required() ?? false"
          [attr.aria-label]="ariaLabel()"
          [attr.aria-describedby]="ariaDescribedby()"
          (change)="onNativeChange($event)"
          (blur)="group?.onTouched()"
          (click)="$event.stopPropagation()"
        />
        <span class="s84-radio__led"></span>
      </span>
      <span class="s84-radio__label"><ng-content /></span>
    </label>
  `,
  styleUrl: 'radio.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"s84-radio " + colorClass()',
    '[class.s84-radio--checked]': 'checked()',
    '[class.s84-radio--disabled]': 'isDisabled()',
    '[attr.id]': 'null',
  },
})
export class S84RadioButton<T = unknown> {
  protected readonly group = inject<S84RadioGroup<T>>(S84RadioGroup, { optional: true });
  private readonly native = viewChild.required<ElementRef<HTMLInputElement>>('native');

  readonly id = input(inject(_IdGenerator).getId('s84-radio-'));
  readonly value = input<T>(undefined as T);
  readonly name = input<string | null>(null);
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Standalone radios (without a group) can be checked directly. */
  readonly checkedInput = input(false, { alias: 'checked', transform: booleanAttribute });
  readonly color = input<S84Color | null>(null);
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly ariaDescribedby = input<string | null>(null, { alias: 'aria-describedby' });
  readonly change = output<S84RadioChange<T>>();

  protected readonly inputId = computed(() => `${this.id()}-input`);
  readonly checked = computed(() =>
    this.group ? this.group.value() === this.value() : this.checkedInput(),
  );
  protected readonly isDisabled = computed(() => this.disabled() || !!this.group?.isDisabled());
  protected readonly colorClass = computed(() =>
    s84ColorClass(this.color() ?? this.group?.color() ?? 'primary'),
  );

  focus(options?: FocusOptions): void {
    this.native().nativeElement.focus(options);
  }

  protected onNativeChange(event: Event): void {
    event.stopPropagation();
    this.group?.select(this);
    this.change.emit(new S84RadioChange(this, this.value()));
  }
}

export const S84_RADIO = [S84RadioGroup, S84RadioButton] as const;
