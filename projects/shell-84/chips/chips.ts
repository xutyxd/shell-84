import { _IdGenerator } from '@angular/cdk/a11y';
import { BACKSPACE, COMMA, DELETE, ENTER, LEFT_ARROW, RIGHT_ARROW } from '@angular/cdk/keycodes';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { S84Color, s84ColorClass, S84Intl } from '@xutyxd/shell-84/core';
import { S84_FORM_FIELD, S84FormFieldControl } from '@xutyxd/shell-84/form-field';
import { S84Icon } from '@xutyxd/shell-84/icon';

/**
 * Compact keycap for tags, filters and entered values.
 *
 *   <s84-chip>FIDO2</s84-chip>
 *   <s84-chip color="secondary" removable (removed)="drop(key)">{{ key.name }}</s84-chip>
 */
@Component({
  selector: 's84-chip',
  exportAs: 's84Chip',
  imports: [S84Icon],
  template: `
    <ng-content select="s84-icon, [s84ChipAvatar]" />
    <span class="s84-chip__label"><ng-content /></span>
    @if (removable()) {
      <button
        type="button"
        class="s84-chip__remove"
        tabindex="-1"
        [disabled]="disabled()"
        [attr.aria-label]="intl.removeChip + ' ' + label()"
        (click)="remove($event)"
      >
        <s84-icon [size]="14">close</s84-icon>
      </button>
    }
  `,
  styleUrl: 'chips.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[attr.role]': 'role',
    '[class]': '"s84-chip " + colorClass()',
    '[class.s84-chip--colored]': '!!color()',
    '[class.s84-chip--disabled]': 'disabled()',
    '[attr.tabindex]': 'removable() && !disabled() ? -1 : null',
    '[attr.aria-disabled]': 'disabled() || null',
    '(keydown)': 'onKeydown($event)',
  },
})
export class S84Chip<T = unknown> {
  // Only a set is a list: a grid also holds an input, which a list may not.
  protected readonly role = inject(S84ChipSet, { optional: true }) ? 'listitem' : null;
  protected readonly intl = inject(S84Intl);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly value = input<T>(undefined as T);
  readonly color = input<S84Color | null>(null);
  readonly removable = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Emits when the user removes the chip (button, Backspace or Delete). */
  readonly removed = output<S84Chip<T>>();

  protected readonly colorClass = computed(() => s84ColorClass(this.color()));

  label(): string {
    return this.element.nativeElement.querySelector('.s84-chip__label')?.textContent?.trim() ?? '';
  }

  focus(): void {
    this.element.nativeElement.focus();
  }

  hostElement(): HTMLElement {
    return this.element.nativeElement;
  }

  remove(event?: Event): void {
    event?.stopPropagation();
    if (this.removable() && !this.disabled()) this.removed.emit(this);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.keyCode === BACKSPACE || event.keyCode === DELETE) {
      event.preventDefault();
      this.remove();
    }
  }
}

/** Row of chips. Arrow keys move between removable chips. */
@Component({
  selector: 's84-chip-set',
  exportAs: 's84ChipSet',
  template: '<ng-content />',
  styleUrl: 'chips.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'list', class: 's84-chip-set', '(keydown)': 'onKeydown($event)' },
})
export class S84ChipSet {
  readonly chips = contentChildren(S84Chip, { descendants: true });

  protected onKeydown(event: KeyboardEvent): void {
    const chips = this.chips().filter((chip) => !chip.disabled());
    const index = chips.findIndex((chip) => chip.hostElement() === document.activeElement);
    if (index === -1) return;
    if (event.keyCode === LEFT_ARROW && index > 0) chips[index - 1].focus();
    if (event.keyCode === RIGHT_ARROW && index < chips.length - 1) chips[index + 1].focus();
  }
}

export interface S84ChipInputEvent {
  /** Trimmed text that was entered. */
  value: string;
  input: HTMLInputElement;
  /** Empties the input. */
  clear(): void;
}

/**
 * Chips plus a text input, as one form-field control.
 *
 *   <s84-form-field>
 *     <s84-label>Allowed origins</s84-label>
 *     <s84-chip-grid #grid>
 *       @for (o of origins(); track o) { <s84-chip removable (removed)="remove(o)">{{ o }}</s84-chip> }
 *       <input [s84ChipInputFor]="grid" (chipTokenEnd)="add($event)" placeholder="Add origin…" />
 *     </s84-chip-grid>
 *   </s84-form-field>
 */
@Component({
  selector: 's84-chip-grid',
  exportAs: 's84ChipGrid',
  template: '<ng-content />',
  styleUrl: 'chips.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: S84FormFieldControl, useExisting: S84ChipGrid }],
  host: {
    role: 'group',
    class: 's84-chip-set s84-chip-grid',
    '[attr.aria-labelledby]': 'labelledBy',
    '(focusin)': 'focused.set(true)',
    '(focusout)': 'onFocusOut($event)',
    '(keydown)': 'onKeydown($event)',
  },
})
export class S84ChipGrid extends S84ChipSet implements S84FormFieldControl {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly labelledBy = inject(S84_FORM_FIELD, { optional: true })?.labelId ?? null;

  readonly disabledInput = input(false, { alias: 'disabled', transform: booleanAttribute });
  readonly requiredInput = input(false, { alias: 'required', transform: booleanAttribute });
  /** Shows the field in error state, e.g. when a required list is empty. */
  readonly errorStateInput = input(false, { alias: 'errorState', transform: booleanAttribute });

  readonly focused = signal(false);
  readonly chipInput = signal<S84ChipInput | null>(null);
  readonly ngControl = null;
  readonly labelable = true;
  readonly id = computed(() => this.chipInput()?.id() ?? '');
  readonly disabled = this.disabledInput;
  readonly required = this.requiredInput;
  readonly errorState = this.errorStateInput;
  readonly empty = computed(() => !this.chips().length && !this.chipInput()?.text());
  readonly describedBy = signal('');

  setDescribedByIds(ids: string[]): void {
    this.describedBy.set(ids.join(' '));
  }

  onContainerClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.s84-chip')) this.chipInput()?.focus();
  }

  protected onFocusOut(event: FocusEvent): void {
    if (!this.element.nativeElement.contains(event.relatedTarget as Node)) this.focused.set(false);
  }

  protected override onKeydown(event: KeyboardEvent): void {
    const chips = this.chips().filter((chip) => !chip.disabled());
    const index = chips.findIndex((chip) => chip.hostElement() === document.activeElement);
    if (index !== -1 && event.keyCode === RIGHT_ARROW && index === chips.length - 1) {
      this.chipInput()?.focus();
      return;
    }
    super.onKeydown(event);
  }

  /** Focuses the last chip, used by the input on Backspace. */
  focusLastChip(): void {
    this.chips()
      .filter((chip) => !chip.disabled())
      .at(-1)
      ?.focus();
  }
}

/** Text input that turns its value into chips on Enter (or other separator keys). */
@Directive({
  selector: 'input[s84ChipInputFor]',
  exportAs: 's84ChipInput',
  host: {
    class: 's84-chip-input s84-input',
    '[id]': 'id()',
    '[disabled]': 'grid().disabled()',
    '[attr.aria-describedby]': 'grid().describedBy() || null',
    '(keydown)': 'onKeydown($event)',
    '(blur)': 'onBlur()',
    '(input)': 'text.set($any($event.target).value)',
  },
})
export class S84ChipInput {
  private readonly element = inject<ElementRef<HTMLInputElement>>(ElementRef);

  readonly grid = input.required<S84ChipGrid>({ alias: 's84ChipInputFor' });
  readonly id = input(inject(_IdGenerator).getId('s84-chip-input-'));
  /** Key codes that end a token. */
  readonly separatorKeyCodes = input<readonly number[]>([ENTER, COMMA]);
  /** Also ends the token when the input loses focus. */
  readonly addOnBlur = input(false, { transform: booleanAttribute });
  readonly chipTokenEnd = output<S84ChipInputEvent>();
  readonly text = signal('');

  constructor() {
    effect(() => this.grid().chipInput.set(this));
  }

  focus(): void {
    this.element.nativeElement.focus();
  }

  protected onKeydown(event: KeyboardEvent): void {
    const input = this.element.nativeElement;
    if (event.keyCode === BACKSPACE && !input.value) {
      event.preventDefault();
      this.grid().focusLastChip();
    } else if (event.keyCode === LEFT_ARROW && input.selectionStart === 0 && !input.value) {
      this.grid().focusLastChip();
    } else if (this.separatorKeyCodes().includes(event.keyCode)) {
      event.preventDefault();
      this.emitToken();
    }
  }

  protected onBlur(): void {
    if (this.addOnBlur()) this.emitToken();
  }

  private emitToken(): void {
    const input = this.element.nativeElement;
    const value = input.value.trim();
    if (!value) return;
    this.chipTokenEnd.emit({
      value,
      input,
      clear: () => {
        input.value = '';
        this.text.set('');
      },
    });
  }
}

export const S84_CHIPS = [S84Chip, S84ChipSet, S84ChipGrid, S84ChipInput] as const;
