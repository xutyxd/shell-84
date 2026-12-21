import { _IdGenerator, ActiveDescendantKeyManager } from '@angular/cdk/a11y';
import { A, DOWN_ARROW, ENTER, ESCAPE, hasModifierKey, SPACE, TAB, UP_ARROW } from '@angular/cdk/keycodes';
import { CdkConnectedOverlay, ConnectedPosition } from '@angular/cdk/overlay';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  contentChildren,
  DestroyRef,
  Directive,
  DoCheck,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  signal,
  untracked,
  ViewEncapsulation,
} from '@angular/core';
import { ControlValueAccessor, NgControl } from '@angular/forms';
import {
  injectControlStateTracker,
  S84_OPTION_PARENT,
  S84ErrorStateMatcher,
  S84Option,
  S84OptionParent,
  S84OptionSelectionChange,
} from '@xutyxd/shell-84/core';
import { S84_FORM_FIELD, S84FormFieldControl } from '@xutyxd/shell-84/form-field';
import { S84Icon } from '@xutyxd/shell-84/icon';

export class S84SelectChange<T = unknown> {
  constructor(
    readonly source: S84Select<T>,
    readonly value: T | T[] | null,
  ) {}
}

/** Custom content for the closed select, instead of the selected option's text. */
@Directive({ selector: 's84-select-trigger' })
export class S84SelectTrigger {}

export const S84_SELECT_POSITIONS: ConnectedPosition[] = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
];

/**
 * Dropdown select, keyboard and screen-reader complete.
 *
 *   <s84-form-field>
 *     <s84-label>Region</s84-label>
 *     <s84-select formControlName="region" placeholder="Choose a node">
 *       <s84-option value="tyo">Tokyo</s84-option>
 *       <s84-option value="osa">Osaka</s84-option>
 *     </s84-select>
 *   </s84-form-field>
 */
@Component({
  selector: 's84-select',
  exportAs: 's84Select',
  imports: [CdkConnectedOverlay, S84Icon],
  template: `
    <span class="s84-select__value" [id]="valueId">
      @if (empty()) {
        <span class="s84-select__placeholder">{{ placeholder() || '\u00a0' }}</span>
      } @else if (customTrigger()) {
        <ng-content select="s84-select-trigger" />
      } @else {
        <span class="s84-select__text">{{ triggerValue() }}</span>
      }
    </span>
    <s84-icon class="s84-select__arrow" [size]="18">expand_more</s84-icon>

    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="origin()"
      [cdkConnectedOverlayOpen]="panelOpen()"
      [cdkConnectedOverlayPositions]="positions"
      [cdkConnectedOverlayMatchWidth]="true"
      [cdkConnectedOverlayPanelClass]="['s84-select-overlay', panelClass()]"
      (overlayOutsideClick)="onOutsideClick($event)"
      (detach)="close()"
      (attach)="onAttached()"
    >
      <div
        class="s84-option-panel s84-select__panel"
        role="listbox"
        tabindex="-1"
        [id]="panelId"
        [attr.aria-multiselectable]="multiple"
        [attr.aria-labelledby]="formField?.labelId ?? null"
        (keydown)="handleKeydown($event)"
      >
        <ng-content />
      </div>
    </ng-template>
  `,
  styleUrl: 'select.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: S84FormFieldControl, useExisting: S84Select },
    { provide: S84_OPTION_PARENT, useExisting: S84Select },
  ],
  host: {
    role: 'combobox',
    class: 's84-select',
    'aria-haspopup': 'listbox',
    '[id]': 'id()',
    '[attr.tabindex]': 'disabled() ? -1 : tabIndex()',
    '[attr.aria-expanded]': 'panelOpen()',
    '[attr.aria-controls]': 'panelOpen() ? panelId : null',
    '[attr.aria-activedescendant]': 'activeOptionId()',
    '[attr.aria-labelledby]': 'labelledBy()',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.aria-describedby]': 'describedBy() || null',
    '[attr.aria-required]': 'required()',
    '[attr.aria-disabled]': 'disabled()',
    '[attr.aria-invalid]': 'errorState() || null',
    '[class.s84-select--open]': 'panelOpen()',
    '[class.s84-select--disabled]': 'disabled()',
    '[class.s84-select--standalone]': '!formField',
    '(keydown)': 'handleKeydown($event)',
    '(click)': 'toggle()',
    '(focus)': 'focused.set(true)',
    '(blur)': 'onBlur()',
  },
})
export class S84Select<T = unknown>
  implements S84FormFieldControl, S84OptionParent, ControlValueAccessor, DoCheck
{
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  protected readonly formField = inject(S84_FORM_FIELD, { optional: true });
  readonly ngControl = inject(NgControl, { self: true, optional: true });
  private readonly tracker = injectControlStateTracker(this.ngControl);
  private readonly ids = inject(_IdGenerator);

  readonly id = input(this.ids.getId('s84-select-'));
  /** Selected value; an array in `multiple` mode. */
  readonly value = model<T | T[] | null>(null);
  readonly placeholder = input('');
  readonly multipleInput = input(false, { alias: 'multiple', transform: booleanAttribute });
  readonly disabledInput = input(false, { alias: 'disabled', transform: booleanAttribute });
  readonly requiredInput = input(false, { alias: 'required', transform: booleanAttribute });
  readonly tabIndex = input(0);
  readonly panelClass = input('');
  /** Label ids, for a select outside a form field. */
  readonly ariaLabelledby = input<string | null>(null, { alias: 'aria-labelledby' });
  readonly ariaLabel = input<string | null>(null, { alias: 'aria-label' });
  /** Compares option values with the selected value. */
  readonly compareWith = input<(a: T, b: T) => boolean>((a, b) => a === b);
  readonly errorStateMatcher = input<S84ErrorStateMatcher | null>(null);

  readonly selectionChange = output<S84SelectChange<T>>();
  readonly openedChange = output<boolean>();

  readonly options = contentChildren<S84Option<T>>(S84Option, { descendants: true });
  protected readonly customTrigger = contentChild(S84SelectTrigger);

  readonly panelOpen = signal(false);
  readonly focused = signal(false);
  private readonly cvaDisabled = signal(false);
  private readonly describedByIds = signal<string[]>([]);
  private readonly activeId = signal<string | null>(null);

  readonly errorState = this.tracker.errorState;
  readonly disabled = computed(() => this.disabledInput() || this.cvaDisabled() || this.tracker.disabled());
  readonly required = computed(() => this.requiredInput() || this.tracker.required());
  readonly labelable = false;
  readonly selected = computed(() => this.options().filter((option) => option.selected()));
  readonly empty = computed(() => this.selected().length === 0);
  protected readonly triggerValue = computed(() =>
    this.selected()
      .map((option) => option.label())
      .join(', '),
  );

  protected readonly valueId = this.ids.getId('s84-select-value-');
  protected readonly panelId = this.ids.getId('s84-select-panel-');
  protected readonly positions = S84_SELECT_POSITIONS;
  protected readonly origin = computed(() => this.formField?.connectionElement() ?? this.element);
  protected readonly describedBy = computed(() => this.describedByIds().join(' '));
  protected readonly labelledBy = computed(() =>
    this.ariaLabel() ? null : [this.formField?.labelId ?? this.ariaLabelledby(), this.valueId].filter(Boolean).join(' '),
  );
  protected readonly activeOptionId = computed(() => (this.panelOpen() ? this.activeId() : null));

  private readonly keyManager = new ActiveDescendantKeyManager<S84Option<T>>(this.options, this.injector)
    .withTypeAhead(200)
    .withVerticalOrientation()
    .withHomeAndEnd()
    .withPageUpDown()
    .withAllowedModifierKeys(['shiftKey']);

  private onChange: (value: T | T[] | null) => void = () => {};
  private onTouched: () => void = () => {};

  get multiple(): boolean {
    return this.multipleInput();
  }

  constructor() {
    if (this.ngControl) this.ngControl.valueAccessor = this;

    // Reflect the model value onto the options.
    // Option values are tracked too: options inside @for get their inputs after the query updates.
    effect(() => {
      const value = this.value();
      const values = this.multiple ? (Array.isArray(value) ? value : []) : value == null ? [] : [value];
      const compare = this.compareWith();
      const states = this.options().map((option) => {
        const optionValue = option.value();
        return [option, values.some((v) => this.compare(compare, optionValue, v as T))] as const;
      });
      untracked(() => states.forEach(([option, selected]) => (selected ? option.select(false) : option.deselect(false))));
    });

    const sub = this.keyManager.change.subscribe(() => {
      const active = this.keyManager.activeItem;
      this.activeId.set(active?.id() ?? null);
      if (this.panelOpen()) {
        active?.scrollIntoView();
      } else if (!this.multiple && active && !active.selected()) {
        // Closed single select: arrows and typeahead change the value directly.
        active.selectViaInteraction();
      }
    });
    inject(DestroyRef).onDestroy(() => {
      sub.unsubscribe();
      this.keyManager.destroy();
    });
  }

  ngDoCheck(): void {
    this.tracker.matcher = this.errorStateMatcher();
    this.tracker.update();
  }

  open(): void {
    if (this.disabled() || this.panelOpen() || !this.options().length) return;
    this.panelOpen.set(true);
    this.openedChange.emit(true);
    const first = this.selected()[0];
    if (first) this.keyManager.setActiveItem(first);
    else this.keyManager.setFirstItemActive();
  }

  close(): void {
    if (!this.panelOpen()) return;
    this.panelOpen.set(false);
    this.openedChange.emit(false);
    this.onTouched();
  }

  toggle(): void {
    if (this.panelOpen()) this.close();
    else this.open();
  }

  focus(options?: FocusOptions): void {
    this.element.nativeElement.focus(options);
  }

  optionSelectionChanged(event: S84OptionSelectionChange): void {
    if (!event.isUserInput) return;
    const option = event.source as S84Option<T>;
    let next: T | T[] | null;
    if (this.multiple) {
      next = this.options()
        .filter((o) => o.selected())
        .map((o) => o.value());
      this.keyManager.setActiveItem(option);
    } else {
      this.options().forEach((o) => o !== option && o.deselect(false));
      next = option.value();
      this.close();
      this.focus();
    }
    const changed = this.multiple || !this.compare(this.compareWith(), this.value() as T, next as T);
    this.value.set(next);
    if (changed) {
      this.onChange(next);
      this.selectionChange.emit(new S84SelectChange(this, next));
    }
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

  setDescribedByIds(ids: string[]): void {
    this.describedByIds.set(ids);
  }

  onContainerClick(event: MouseEvent): void {
    if (this.element.nativeElement.contains(event.target as Node)) return;
    this.focus();
    this.open();
  }

  protected handleKeydown(event: KeyboardEvent): void {
    if (this.disabled()) return;
    if (this.panelOpen()) this.handleOpenKeydown(event);
    else this.handleClosedKeydown(event);
  }

  protected onAttached(): void {
    this.keyManager.activeItem?.scrollIntoView();
  }

  protected onOutsideClick(event: MouseEvent): void {
    // Clicks on the trigger toggle the panel themselves.
    if (!this.element.nativeElement.contains(event.target as Node)) this.close();
  }

  protected onBlur(): void {
    this.focused.set(false);
    if (!this.panelOpen()) this.onTouched();
  }

  private handleClosedKeydown(event: KeyboardEvent): void {
    const { keyCode } = event;
    const arrow = keyCode === DOWN_ARROW || keyCode === UP_ARROW;
    if (((keyCode === ENTER || keyCode === SPACE) && !hasModifierKey(event)) || (event.altKey && arrow)) {
      event.preventDefault();
      this.open();
    } else if (this.multiple && arrow) {
      event.preventDefault();
      this.open();
    } else if (keyCode !== TAB) {
      // Move from the selected option, which may have been set by the model rather than the keyboard.
      const selected = this.selected()[0];
      if (selected && this.keyManager.activeItem !== selected) this.keyManager.updateActiveItem(selected);
      this.keyManager.onKeydown(event);
    }
  }

  private handleOpenKeydown(event: KeyboardEvent): void {
    const { keyCode } = event;
    const active = this.keyManager.activeItem;
    if (keyCode === ESCAPE || keyCode === TAB || (event.altKey && keyCode === UP_ARROW)) {
      if (keyCode !== TAB) event.preventDefault();
      this.close();
    } else if ((keyCode === ENTER || keyCode === SPACE) && active && !this.keyManager.isTyping()) {
      event.preventDefault();
      active.selectViaInteraction();
    } else if (this.multiple && keyCode === A && event.ctrlKey) {
      event.preventDefault();
      const select = this.options().some((o) => !o.disabled && !o.selected());
      this.options().forEach((o) => {
        if (!o.disabled && o.selected() !== select) o.selectViaInteraction();
      });
    } else {
      this.keyManager.onKeydown(event);
    }
  }

  private compare(compareWith: (a: T, b: T) => boolean, a: T, b: T): boolean {
    try {
      return compareWith(a, b);
    } catch {
      return false;
    }
  }
}
