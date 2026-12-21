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
  output,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { S84Color, s84ColorClass } from '@xutyxd/shell-84/core';

export class S84SlideToggleChange {
  constructor(
    readonly source: S84SlideToggle,
    readonly checked: boolean,
  ) {}
}

/**
 * Hardware slide switch with an indicator LED on the knob.
 *
 *   <s84-slide-toggle formControlName="mfa">Require MFA for this console</s84-slide-toggle>
 */
@Component({
  selector: 's84-slide-toggle',
  exportAs: 's84SlideToggle',
  template: `
    <button
      #switch
      type="button"
      role="switch"
      class="s84-slide-toggle__switch"
      [id]="buttonId()"
      [disabled]="isDisabled()"
      [attr.aria-checked]="checked()"
      [attr.aria-label]="ariaLabel()"
      [attr.aria-labelledby]="ariaLabel() ? null : labelId()"
      [attr.aria-describedby]="ariaDescribedby()"
      (click)="toggle()"
      (blur)="onTouched()"
    >
      <span class="s84-slide-toggle__knob"><span class="s84-slide-toggle__led"></span></span>
    </button>
    <label class="s84-slide-toggle__label" [id]="labelId()" [attr.for]="buttonId()"><ng-content /></label>
  `,
  styleUrl: 'slide-toggle.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => S84SlideToggle), multi: true },
  ],
  host: {
    '[class]': '"s84-slide-toggle " + colorClass()',
    '[class.s84-slide-toggle--checked]': 'checked()',
    '[class.s84-slide-toggle--disabled]': 'isDisabled()',
    '[class.s84-slide-toggle--before]': 'labelPosition() === "before"',
    '[attr.id]': 'null',
  },
})
export class S84SlideToggle implements ControlValueAccessor {
  private readonly button = viewChild.required<ElementRef<HTMLButtonElement>>('switch');

  readonly id = input(inject(_IdGenerator).getId('s84-slide-toggle-'));
  readonly checked = model(false);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly color = input<S84Color>('primary');
  readonly labelPosition = input<'before' | 'after'>('after');
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  readonly ariaDescribedby = input<string | null>(null, { alias: 'aria-describedby' });
  readonly change = output<S84SlideToggleChange>();

  private readonly cvaDisabled = signal(false);
  protected readonly buttonId = computed(() => `${this.id()}-button`);
  protected readonly labelId = computed(() => `${this.id()}-label`);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());
  protected readonly colorClass = computed(() => s84ColorClass(this.color()));

  private onChange: (value: boolean) => void = () => {};
  protected onTouched: () => void = () => {};

  toggle(): void {
    const checked = !this.checked();
    this.checked.set(checked);
    this.onChange(checked);
    this.change.emit(new S84SlideToggleChange(this, checked));
  }

  focus(options?: FocusOptions): void {
    this.button().nativeElement.focus(options);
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
}
