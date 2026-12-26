import { _IdGenerator, ActiveDescendantKeyManager } from '@angular/cdk/a11y';
import { DOWN_ARROW, ENTER, ESCAPE, TAB, UP_ARROW } from '@angular/cdk/keycodes';
import {
  createFlexibleConnectedPositionStrategy,
  createOverlayRef,
  createRepositionScrollStrategy,
  OverlayRef,
} from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  forwardRef,
  inject,
  Injector,
  input,
  output,
  signal,
  TemplateRef,
  untracked,
  viewChild,
  ViewContainerRef,
  ViewEncapsulation,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  S84_OPTION_PARENT,
  S84Option,
  S84OptionParent,
  S84OptionSelectionChange,
} from '@xutyxd/shell-84/core';
import { S84_FORM_FIELD } from '@xutyxd/shell-84/form-field';
import { S84_SELECT_POSITIONS } from '@xutyxd/shell-84/select';
import { Subscription } from 'rxjs';

export class S84AutocompleteSelectedEvent<T = unknown> {
  constructor(
    readonly source: S84Autocomplete<T>,
    readonly option: S84Option<T>,
  ) {}
}

/**
 * Suggestion panel for a text input. Filtering is up to you: render the options you want shown.
 *
 *   <input s84Input [s84Autocomplete]="nodes" [formControl]="node" />
 *   <s84-autocomplete #nodes [displayWith]="nodeName">
 *     @for (n of filtered(); track n.id) { <s84-option [value]="n">{{ n.name }}</s84-option> }
 *   </s84-autocomplete>
 */
@Component({
  selector: 's84-autocomplete',
  exportAs: 's84Autocomplete',
  template: `
    <ng-template>
      <div
        class="s84-option-panel s84-autocomplete__panel"
        role="listbox"
        [id]="id"
        [class]="panelClass()"
        [class.s84-autocomplete__panel--empty]="!options().length"
        [attr.aria-labelledby]="labelledBy"
      >
        <ng-content />
      </div>
    </ng-template>
  `,
  styles: `.s84-autocomplete__panel--empty { display: none; }`,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: S84_OPTION_PARENT, useExisting: S84Autocomplete }],
})
export class S84Autocomplete<T = unknown> implements S84OptionParent {
  private readonly injector = inject(Injector);
  readonly id = inject(_IdGenerator).getId('s84-autocomplete-');
  readonly labelledBy = inject(S84_FORM_FIELD, { optional: true })?.labelId ?? null;

  /** Turns an option value into the text shown in the input. */
  readonly displayWith = input<((value: T) => string) | null>(null);
  /** Highlights the first option whenever the panel opens or the options change. */
  readonly autoActiveFirstOption = input(false, { transform: booleanAttribute });
  readonly panelClass = input('');
  readonly optionSelected = output<S84AutocompleteSelectedEvent<T>>();
  readonly opened = output<void>();
  readonly closed = output<void>();

  readonly options = contentChildren<S84Option<T>>(S84Option, { descendants: true });
  readonly template = viewChild.required(TemplateRef);
  readonly multiple = false;
  readonly isOpen = signal(false);
  readonly activeId = signal<string | null>(null);

  readonly keyManager = new ActiveDescendantKeyManager<S84Option<T>>(this.options, this.injector)
    .withWrap()
    .withHomeAndEnd()
    .withPageUpDown();

  /** Set by the trigger that owns the panel. */
  onSelect: ((option: S84Option<T>) => void) | null = null;

  constructor() {
    const sub = this.keyManager.change.subscribe(() => {
      this.activeId.set(this.keyManager.activeItem?.id() ?? null);
      this.keyManager.activeItem?.scrollIntoView();
    });
    inject(DestroyRef).onDestroy(() => {
      sub.unsubscribe();
      this.keyManager.destroy();
    });

    effect(() => {
      const options = this.options();
      if (!this.isOpen()) return;
      untracked(() => {
        if (this.autoActiveFirstOption() && options.length) this.keyManager.setFirstItemActive();
        else if (!options.includes(this.keyManager.activeItem!)) this.keyManager.setActiveItem(-1);
      });
    });
  }

  optionSelectionChanged(event: S84OptionSelectionChange): void {
    if (event.isUserInput) this.onSelect?.(event.source as S84Option<T>);
  }

  display(value: T | null): string {
    if (value == null) return '';
    const fn = this.displayWith();
    return fn ? fn(value) : String(value);
  }
}

/** Connects an input to an `s84-autocomplete` panel. */
@Directive({
  selector: 'input[s84Autocomplete], textarea[s84Autocomplete]',
  exportAs: 's84AutocompleteTrigger',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => S84AutocompleteTrigger), multi: true },
  ],
  host: {
    role: 'combobox',
    autocomplete: 'off',
    'aria-autocomplete': 'list',
    'aria-haspopup': 'listbox',
    '[attr.aria-expanded]': 'panelVisible()',
    '[attr.aria-controls]': 'panelVisible() ? autocomplete().id : null',
    '[attr.aria-activedescendant]': 'panelVisible() ? autocomplete().activeId() : null',
    '(focus)': 'onFocus()',
    '(blur)': 'onTouched()',
    '(input)': 'onInput($event)',
    '(keydown)': 'onKeydown($event)',
    '(click)': 'open()',
    '(mousedown)': 'onMousedown()',
  },
})
export class S84AutocompleteTrigger<T = unknown> implements ControlValueAccessor {
  private readonly element = inject<ElementRef<HTMLInputElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly formField = inject(S84_FORM_FIELD, { optional: true });

  readonly autocomplete = input.required<S84Autocomplete<T>>({ alias: 's84Autocomplete' });
  readonly autocompleteDisabled = input(false, {
    alias: 's84AutocompleteDisabled',
    transform: booleanAttribute,
  });

  readonly panelVisible = computed(
    () => this.autocomplete().isOpen() && this.autocomplete().options().length > 0,
  );

  private overlayRef: OverlayRef | null = null;
  private portal: TemplatePortal | null = null;
  private outsideSub = Subscription.EMPTY;
  private onChange: (value: T | string | null) => void = () => {};
  protected onTouched: () => void = () => {};
  private disabled = false;
  /** The next focus must not open the panel: it returns after a selection, or a click is about to open it. */
  protected skipFocusOpen = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.outsideSub.unsubscribe();
      this.overlayRef?.dispose();
    });
  }

  open(): void {
    const autocomplete = this.autocomplete();
    if (this.disabled || this.autocompleteDisabled() || autocomplete.isOpen()) return;
    const overlay = this.overlayRef ?? this.createOverlay();
    this.portal ??= new TemplatePortal(autocomplete.template(), this.viewContainerRef);
    overlay.attach(this.portal);
    overlay.updateSize({ width: this.origin().nativeElement.getBoundingClientRect().width });
    autocomplete.onSelect = (option) => this.select(option);
    autocomplete.isOpen.set(true);
    autocomplete.opened.emit();
    this.outsideSub = overlay.outsidePointerEvents().subscribe((event) => {
      const target = event.target as Node;
      if (!this.element.nativeElement.contains(target) && !this.origin().nativeElement.contains(target)) {
        this.close();
      }
    });
  }

  close(): void {
    const autocomplete = this.autocomplete();
    if (!autocomplete.isOpen()) return;
    this.outsideSub.unsubscribe();
    this.overlayRef?.detach();
    autocomplete.isOpen.set(false);
    autocomplete.keyManager.setActiveItem(-1);
    autocomplete.closed.emit();
  }

  writeValue(value: T | null): void {
    this.element.nativeElement.value = this.autocomplete().display(value);
  }
  registerOnChange(fn: (value: T | string | null) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    this.element.nativeElement.disabled = disabled;
  }

  /**
   * With the mouse, the click opens the panel: opened by the focus, it could take the end of the same click.
   *
   * This can not be an expression of the template: Angular prevents the event when it is `false`, and the input would
   * get no focus.
   */
  protected onMousedown(): void {
    this.skipFocusOpen = document.activeElement !== this.element.nativeElement;
  }

  protected onFocus(): void {
    if (this.skipFocusOpen) this.skipFocusOpen = false;
    else this.open();
  }

  protected onInput(event: Event): void {
    // Typed text is the value until an option is picked, as with a plain input.
    this.onChange((event.target as HTMLInputElement).value);
    this.open();
  }

  protected onKeydown(keyboardEvent: Event): void {
    const event = keyboardEvent as KeyboardEvent;
    const autocomplete = this.autocomplete();
    const { keyCode } = event;
    if (keyCode === ESCAPE && autocomplete.isOpen()) {
      event.preventDefault();
      this.close();
    } else if (keyCode === ENTER && this.panelVisible() && autocomplete.keyManager.activeItem) {
      event.preventDefault();
      autocomplete.keyManager.activeItem.selectViaInteraction();
    } else if (keyCode === TAB) {
      this.close();
    } else if (keyCode === DOWN_ARROW || keyCode === UP_ARROW) {
      event.preventDefault();
      this.open();
      autocomplete.keyManager.onKeydown(event);
    }
  }

  private select(option: S84Option<T>): void {
    const autocomplete = this.autocomplete();
    autocomplete.options().forEach((o) => o !== option && o.deselect(false));
    const value = option.value();
    this.element.nativeElement.value = autocomplete.display(value);
    this.onChange(value);
    autocomplete.optionSelected.emit(new S84AutocompleteSelectedEvent(autocomplete, option));
    this.close();
    if (document.activeElement !== this.element.nativeElement) {
      this.skipFocusOpen = true;
      this.element.nativeElement.focus();
    }
  }

  private origin(): ElementRef<HTMLElement> {
    return this.formField?.connectionElement() ?? this.element;
  }

  private createOverlay(): OverlayRef {
    this.overlayRef = createOverlayRef(this.injector, {
      positionStrategy: createFlexibleConnectedPositionStrategy(this.injector, this.origin())
        .withPositions(S84_SELECT_POSITIONS)
        .withFlexibleDimensions(false)
        .withPush(false),
      scrollStrategy: createRepositionScrollStrategy(this.injector),
      panelClass: 's84-autocomplete-overlay',
    });
    return this.overlayRef;
  }
}

export const S84_AUTOCOMPLETE = [S84Autocomplete, S84AutocompleteTrigger] as const;
