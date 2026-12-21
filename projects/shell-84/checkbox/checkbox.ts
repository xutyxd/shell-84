import { _IdGenerator } from '@angular/cdk/a11y';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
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

export class S84CheckboxChange {
  constructor(
    readonly source: S84Checkbox,
    readonly checked: boolean,
  ) {}
}

/**
 * Checkbox keycap.
 *
 *   <s84-checkbox formControlName="remember">Keep this console signed in</s84-checkbox>
 */
@Component({
  selector: 's84-checkbox',
  exportAs: 's84Checkbox',
  template: `
    <label class="s84-checkbox__container" [attr.for]="inputId()">
      <span class="s84-checkbox__box">
        <input
          #native
          type="checkbox"
          class="s84-checkbox__input"
          [id]="inputId()"
          [checked]="checked()"
          [indeterminate]="indeterminate()"
          [disabled]="isDisabled()"
          [required]="required()"
          [attr.name]="name()"
          [attr.value]="value()"
          [attr.aria-label]="ariaLabel()"
          [attr.aria-labelledby]="ariaLabelledby()"
          [attr.aria-describedby]="ariaDescribedby()"
          [attr.aria-checked]="indeterminate() ? 'mixed' : null"
          (change)="onNativeChange($event)"
          (blur)="onTouched()"
          (click)="$event.stopPropagation()"
        />
        <svg class="s84-checkbox__mark" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          @if (indeterminate()) {
            <path d="M4 8h8" />
          } @else {
            <path d="M3.5 8.5l3 3 6-7" />
          }
        </svg>
      </span>
      <span class="s84-checkbox__label"><ng-content /></span>
    </label>
  `,
  styleUrl: 'checkbox.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => S84Checkbox), multi: true }],
  host: {
    '[class]': '"s84-checkbox " + colorClass()',
    '[class.s84-checkbox--checked]': 'checked() || indeterminate()',
    '[class.s84-checkbox--disabled]': 'isDisabled()',
    '[class.s84-checkbox--before]': 'labelPosition() === "before"',
    '[attr.id]': 'null',
  },
})
export class S84Checkbox implements ControlValueAccessor {
  private readonly native = viewChild.required<ElementRef<HTMLInputElement>>('native');

  readonly id = input(inject(_IdGenerator).getId('s84-checkbox-'));
  readonly checked = model(false);
  readonly indeterminate = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly color = input<S84Color>('primary');
  readonly labelPosition = input<'before' | 'after'>('after');
  readonly name = input<string | null>(null);
  readonly value = input<string | null>(null);
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly ariaLabelledby = input<string | null>(null, { alias: 'aria-labelledby' });
  readonly ariaDescribedby = input<string | null>(null, { alias: 'aria-describedby' });

  readonly change = output<S84CheckboxChange>();

  private readonly cvaDisabled = signal(false);
  protected readonly inputId = computed(() => `${this.id()}-input`);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly colorClass = computed(() => s84ColorClass(this.color()));

  private onChange: (value: boolean) => void = () => {};
  protected onTouched: () => void = () => {};

  constructor() {
    // `indeterminate` is a property only; keep the native element in sync.
    effect(() => (this.native().nativeElement.indeterminate = this.indeterminate()));
  }

  toggle(): void {
    this.setChecked(!this.checked());
  }

  focus(options?: FocusOptions): void {
    this.native().nativeElement.focus(options);
  }

  writeValue(value: unknown): void {
    this.checked.set(!!value);
  }
  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.cvaDisabled.set(disabled);
  }

  protected onNativeChange(event: Event): void {
    event.stopPropagation();
    this.setChecked((event.target as HTMLInputElement).checked);
  }

  private setChecked(checked: boolean): void {
    this.indeterminate.set(false);
    this.checked.set(checked);
    this.onChange(checked);
    this.change.emit(new S84CheckboxChange(this, checked));
  }
}
