import { Highlightable, _IdGenerator } from '@angular/cdk/a11y';
import { ENTER, hasModifierKey, SPACE } from '@angular/cdk/keycodes';
import {
  AfterViewChecked,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  InjectionToken,
  input,
  output,
  signal,
  ViewEncapsulation,
} from '@angular/core';

/** Component that hosts options (select, autocomplete). */
export interface S84OptionParent {
  readonly multiple: boolean;
  /** Called whenever an option changes its selection. */
  optionSelectionChanged?(event: S84OptionSelectionChange): void;
}

export const S84_OPTION_PARENT = new InjectionToken<S84OptionParent>('S84_OPTION_PARENT');

/** Contract of an option group, provided by `S84Optgroup`. */
export interface S84OptgroupLike {
  readonly disabled: () => boolean;
}

export const S84_OPTGROUP = new InjectionToken<S84OptgroupLike>('S84_OPTGROUP');

export class S84OptionSelectionChange<T = unknown> {
  constructor(
    readonly source: S84Option<T>,
    readonly isUserInput = false,
  ) {}
}

/** Single choice inside a select or an autocomplete panel. */
@Component({
  selector: 's84-option',
  exportAs: 's84Option',
  template: `
    @if (multiple) {
      <span class="s84-option__check" aria-hidden="true"></span>
    }
    <span class="s84-option__text"><ng-content /></span>
    @if (!multiple && selected()) {
      <span class="s84-option__led" aria-hidden="true"></span>
    }
  `,
  styleUrl: 'option.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'option',
    class: 's84-option',
    '[id]': 'id()',
    '[attr.aria-selected]': 'selected()',
    '[attr.aria-disabled]': 'disabled',
    '[class.s84-option--multiple]': 'multiple',
    '[class.s84-option--selected]': 'selected()',
    '[class.s84-option--active]': 'active()',
    '[class.s84-option--disabled]': 'disabled',
    '(click)': 'selectViaInteraction()',
    '(keydown)': 'handleKeydown($event)',
  },
})
export class S84Option<T = unknown> implements Highlightable, AfterViewChecked {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly parent = inject(S84_OPTION_PARENT, { optional: true });
  private readonly group = inject(S84_OPTGROUP, { optional: true });

  readonly value = input<T>(undefined as T);
  readonly id = input(inject(_IdGenerator).getId('s84-option-'));
  readonly disabledInput = input(false, { alias: 'disabled', transform: booleanAttribute });

  /** Emits when the option is selected or deselected. */
  readonly selectionChange = output<S84OptionSelectionChange<T>>();

  readonly selected = signal(false);
  readonly active = signal(false);
  /** Rendered text of the option, kept in sync after every check. */
  readonly label = signal('');

  get multiple(): boolean {
    return !!this.parent?.multiple;
  }

  get disabled(): boolean {
    return this.disabledInput() || !!this.group?.disabled();
  }

  /** Text shown for the option, used by triggers and typeahead. */
  get viewValue(): string {
    return this.label() || this.readLabel();
  }

  getLabel(): string {
    return this.viewValue;
  }

  ngAfterViewChecked(): void {
    const label = this.readLabel();
    if (label !== this.label()) this.label.set(label);
  }

  private readLabel(): string {
    return (this.element.nativeElement.querySelector('.s84-option__text')?.textContent ?? '').trim();
  }

  select(emit = true): void {
    if (!this.selected()) {
      this.selected.set(true);
      if (emit) this.emitChange(false);
    }
  }

  deselect(emit = true): void {
    if (this.selected()) {
      this.selected.set(false);
      if (emit) this.emitChange(false);
    }
  }

  setActiveStyles(): void {
    this.active.set(true);
  }

  setInactiveStyles(): void {
    this.active.set(false);
  }

  focus(): void {
    this.element.nativeElement.focus();
  }

  scrollIntoView(): void {
    this.element.nativeElement.scrollIntoView?.({ block: 'nearest' });
  }

  hostElement(): HTMLElement {
    return this.element.nativeElement;
  }

  /** Selects (or toggles, in multiple mode) the option as if the user picked it. */
  selectViaInteraction(): void {
    if (this.disabled) return;
    this.selected.set(this.multiple ? !this.selected() : true);
    this.emitChange(true);
  }

  private emitChange(isUserInput: boolean): void {
    const event = new S84OptionSelectionChange<T>(this, isUserInput);
    this.selectionChange.emit(event);
    this.parent?.optionSelectionChanged?.(event as S84OptionSelectionChange);
  }

  protected handleKeydown(event: KeyboardEvent): void {
    if ((event.keyCode === ENTER || event.keyCode === SPACE) && !hasModifierKey(event)) {
      this.selectViaInteraction();
      event.preventDefault();
    }
  }
}
