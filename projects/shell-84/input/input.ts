import { _IdGenerator } from '@angular/cdk/a11y';
import {
  booleanAttribute,
  computed,
  Directive,
  DoCheck,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { NgControl } from '@angular/forms';
import { injectControlStateTracker, S84ErrorStateMatcher } from '@xutyxd/shell-84/core';
import { S84_FORM_FIELD, S84FormFieldControl } from '@xutyxd/shell-84/form-field';

/**
 * Native `<input>` / `<textarea>` styled as a deck well. Put it inside `<s84-form-field>`.
 *
 *   <input s84Input formControlName="email" type="email" />
 *   <input s84Input mono type="password" />
 */
@Directive({
  selector: 'input[s84Input], textarea[s84Input]',
  exportAs: 's84Input',
  providers: [{ provide: S84FormFieldControl, useExisting: S84Input }],
  host: {
    class: 's84-input',
    '[class.s84-input--mono]': 'mono()',
    '[class.s84-input--standalone]': '!inFormField',
    '[id]': 'id()',
    '[attr.aria-invalid]': 'errorState() ? "true" : null',
    '[attr.aria-describedby]': 'describedBy() || null',
    '(focus)': 'focused.set(true)',
    '(blur)': 'focused.set(false)',
    '(input)': 'syncValue()',
  },
})
export class S84Input implements S84FormFieldControl, DoCheck {
  private readonly element = inject<ElementRef<HTMLInputElement | HTMLTextAreaElement>>(ElementRef);
  protected readonly inFormField = !!inject(S84_FORM_FIELD, { optional: true });
  readonly ngControl = inject(NgControl, { self: true, optional: true });
  private readonly tracker = injectControlStateTracker(this.ngControl);

  readonly id = input(inject(_IdGenerator).getId('s84-input-'));
  /** Monospace, tabular digits: secrets, codes, identifiers. */
  readonly mono = input(false, { transform: booleanAttribute });
  /** Overrides when the control shows its error state. */
  readonly errorStateMatcher = input<S84ErrorStateMatcher | null>(null);

  readonly focused = signal(false);
  private readonly value = signal('');
  private readonly nativeDisabled = signal(false);
  private readonly nativeRequired = signal(false);
  private readonly describedByIds = signal<string[]>([]);

  readonly empty = computed(() => !this.value());
  readonly errorState = this.tracker.errorState;
  readonly disabled = computed(() => this.nativeDisabled() || this.tracker.disabled());
  readonly required = computed(() => this.nativeRequired() || this.tracker.required());
  readonly labelable = true;
  protected readonly describedBy = computed(() => this.describedByIds().join(' '));

  ngDoCheck(): void {
    this.tracker.matcher = this.errorStateMatcher();
    this.tracker.update();
    const el = this.element.nativeElement;
    this.nativeDisabled.set(el.disabled);
    this.nativeRequired.set(el.required);
    this.syncValue();
  }

  setDescribedByIds(ids: string[]): void {
    this.describedByIds.set(ids);
  }

  onContainerClick(event: MouseEvent): void {
    if (event.target !== this.element.nativeElement && !this.disabled()) this.focus();
  }

  focus(options?: FocusOptions): void {
    this.element.nativeElement.focus(options);
  }

  protected syncValue(): void {
    const el = this.element.nativeElement;
    // Inputs with unparsable content (e.g. half-typed dates) report an empty value but aren't empty.
    const badInput = (el as HTMLInputElement).validity?.badInput;
    this.value.set(el.value || (badInput ? ' ' : ''));
  }
}
