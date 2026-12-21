import { _IdGenerator } from '@angular/cdk/a11y';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DoCheck,
  ElementRef,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';
import { ControlValueAccessor, NgControl } from '@angular/forms';
import { injectControlStateTracker, S84ErrorStateMatcher, S84Intl } from '@xutyxd/shell-84/core';
import { S84_FORM_FIELD, S84FormFieldControl } from '@xutyxd/shell-84/form-field';

/**
 * Tape counter for one-time codes. Handles typing, deleting, arrows and pasting a whole code.
 *
 *   <s84-form-field>
 *     <s84-label>Tape-counter // 6-digit verification code</s84-label>
 *     <s84-otp-input formControlName="code" [length]="6" [groupSize]="3" (completed)="verify($event)" />
 *   </s84-form-field>
 */
@Component({
  selector: 's84-otp-input',
  exportAs: 's84OtpInput',
  template: `
    @for (cell of cells(); track $index) {
      @if (groupSize() && $index > 0 && $index % groupSize() === 0) {
        <span class="s84-otp-input__separator" aria-hidden="true">-</span>
      }
      <input
        #cell
        class="s84-otp-input__cell"
        [id]="$index === 0 ? id() : null"
        [value]="cell"
        [attr.inputmode]="mode() === 'numeric' ? 'numeric' : 'text'"
        [attr.autocomplete]="$index === 0 ? 'one-time-code' : 'off'"
        [attr.aria-label]="intl.otpDigitLabel($index, length())"
        [attr.aria-invalid]="errorState() || null"
        [attr.aria-describedby]="describedBy() || null"
        [attr.aria-labelledby]="labelledBy"
        [disabled]="disabled()"
        maxlength="1"
        spellcheck="false"
        (input)="onInput($index, $event)"
        (keydown)="onKeydown($index, $event)"
        (paste)="onPaste($index, $event)"
        (focus)="onFocus($event)"
        (blur)="onBlur()"
      />
    }
  `,
  styleUrl: 'otp-input.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: S84FormFieldControl, useExisting: S84OtpInput }],
  host: {
    role: 'group',
    class: 's84-otp-input',
    '[class.s84-otp-input--invalid]': 'errorState()',
    '[class.s84-otp-input--disabled]': 'disabled()',
    '[attr.aria-labelledby]': 'labelledBy',
  },
})
export class S84OtpInput implements S84FormFieldControl, ControlValueAccessor, DoCheck {
  protected readonly intl = inject(S84Intl);
  readonly ngControl = inject(NgControl, { self: true, optional: true });
  private readonly tracker = injectControlStateTracker(this.ngControl);
  protected readonly labelledBy = inject(S84_FORM_FIELD, { optional: true })?.labelId ?? null;

  readonly id = input(inject(_IdGenerator).getId('s84-otp-'));
  readonly length = input(6, { transform: numberAttribute });
  /** Draws a separator every N cells (`482-910`). 0 disables it. */
  readonly groupSize = input(3, { transform: numberAttribute });
  /** `numeric` only accepts digits; `alphanumeric` accepts letters and digits (uppercased). */
  readonly mode = input<'numeric' | 'alphanumeric'>('numeric');
  readonly disabledInput = input(false, { alias: 'disabled', transform: booleanAttribute });
  readonly requiredInput = input(false, { alias: 'required', transform: booleanAttribute });
  readonly errorStateMatcher = input<S84ErrorStateMatcher | null>(null);

  /** Emits the code once every cell is filled. */
  readonly completed = output<string>();
  /** Emits the code on every change. */
  readonly valueChange = output<string>();

  private readonly chars = signal<string[]>([]);
  private readonly cvaDisabled = signal(false);
  private readonly describedByIds = signal<string[]>([]);
  private readonly inputs = viewChildren<ElementRef<HTMLInputElement>>('cell');

  readonly focused = signal(false);
  readonly bare = true;
  readonly errorState = this.tracker.errorState;
  readonly disabled = computed(() => this.disabledInput() || this.cvaDisabled() || this.tracker.disabled());
  readonly required = computed(() => this.requiredInput() || this.tracker.required());
  readonly empty = computed(() => !this.value());
  readonly value = computed(() => this.chars().join(''));
  protected readonly cells = computed(() =>
    Array.from({ length: this.length() }, (_, i) => this.chars()[i] ?? ''),
  );
  protected readonly describedBy = computed(() => this.describedByIds().join(' '));

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    if (this.ngControl) this.ngControl.valueAccessor = this;
  }

  ngDoCheck(): void {
    this.tracker.matcher = this.errorStateMatcher();
    this.tracker.update();
  }

  writeValue(value: string | null): void {
    this.chars.set(this.sanitize(value ?? '').slice(0, this.length()).split(''));
  }
  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.cvaDisabled.set(disabled);
  }

  setDescribedByIds(ids: string[]): void {
    this.describedByIds.set(ids);
  }

  onContainerClick(): void {
    this.focusCell(Math.min(this.value().length, this.length() - 1));
  }

  /** Focuses the first empty cell. */
  focus(): void {
    this.onContainerClick();
  }

  clear(): void {
    this.setChars([]);
    this.focusCell(0);
  }

  protected onInput(index: number, event: Event): void {
    const target = event.target as HTMLInputElement;
    const typed = this.sanitize(target.value);
    if (!typed) {
      target.value = this.cells()[index];
      return;
    }
    // Several characters arrive at once with autofill (one-time-code) or IME.
    this.fillFrom(index, typed);
  }

  protected onKeydown(index: number, event: KeyboardEvent): void {
    const cells = this.cells();
    switch (event.key) {
      case 'Backspace':
        event.preventDefault();
        if (cells[index]) {
          this.updateChar(index, '');
        } else if (index > 0) {
          this.updateChar(index - 1, '');
          this.focusCell(index - 1);
        }
        break;
      case 'Delete':
        event.preventDefault();
        this.updateChar(index, '');
        break;
      case 'ArrowLeft':
        event.preventDefault();
        this.focusCell(index - 1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        this.focusCell(index + 1);
        break;
      case 'Home':
        event.preventDefault();
        this.focusCell(0);
        break;
      case 'End':
        event.preventDefault();
        this.focusCell(this.length() - 1);
        break;
      default:
        // Overwrite a filled cell instead of being blocked by maxlength.
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && cells[index]) {
          const char = this.sanitize(event.key);
          event.preventDefault();
          if (char) this.fillFrom(index, char);
        }
    }
  }

  protected onPaste(index: number, event: ClipboardEvent): void {
    event.preventDefault();
    const text = this.sanitize(event.clipboardData?.getData('text') ?? '');
    if (text) this.fillFrom(text.length >= this.length() ? 0 : index, text);
  }

  protected onFocus(event: FocusEvent): void {
    this.focused.set(true);
    (event.target as HTMLInputElement).select();
  }

  protected onBlur(): void {
    // Focus may be moving to a sibling cell; check after the event loop settles.
    queueMicrotask(() => {
      const active = this.inputs().some((ref) => ref.nativeElement === document.activeElement);
      if (!active) {
        this.focused.set(false);
        this.onTouched();
      }
    });
  }

  private fillFrom(index: number, text: string): void {
    const next = [...this.cells()];
    let cursor = Math.min(index, this.value().length);
    for (const char of text) {
      if (cursor >= this.length()) break;
      next[cursor++] = char;
    }
    this.setChars(next);
    this.focusCell(Math.min(this.value().length, this.length() - 1));
  }

  private updateChar(index: number, char: string): void {
    const next = [...this.cells()];
    next[index] = char;
    this.setChars(next);
  }

  private setChars(chars: string[]): void {
    // Keep the code contiguous: an empty cell in the middle ends the value.
    const end = chars.findIndex((c) => !c);
    const normalized = end === -1 ? chars : chars.slice(0, end).concat(chars.slice(end + 1).filter(Boolean));
    this.chars.set(normalized.filter(Boolean));
    const value = this.value();
    this.onChange(value);
    this.valueChange.emit(value);
    if (value.length === this.length()) this.completed.emit(value);
  }

  private focusCell(index: number): void {
    const target = this.inputs()[Math.max(0, Math.min(index, this.length() - 1))];
    target?.nativeElement.focus();
  }

  private sanitize(text: string): string {
    return this.mode() === 'numeric'
      ? text.replace(/\D/g, '')
      : text.replace(/[^a-z0-9]/gi, '').toUpperCase();
  }
}
