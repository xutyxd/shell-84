import { CdkTrapFocus } from '@angular/cdk/a11y';
import { DOWN_ARROW, ESCAPE } from '@angular/cdk/keycodes';
import {
  createFlexibleConnectedPositionStrategy,
  createOverlayRef,
  createRepositionScrollStrategy,
  OverlayRef,
} from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { _CdkPrivateStyleLoader } from '@angular/cdk/private';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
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
  viewChild,
  ViewContainerRef,
  ViewEncapsulation,
} from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
  Validator,
} from '@angular/forms';
import { _S84ButtonStyles, S84ButtonAppearance, s84ButtonClasses } from '@xutyxd/shell-84/button';
import { S84_DATE_FORMATS, S84DateAdapter, S84Intl } from '@xutyxd/shell-84/core';
import { S84_FORM_FIELD } from '@xutyxd/shell-84/form-field';
import { S84Icon } from '@xutyxd/shell-84/icon';
import { Subscription } from 'rxjs';
import { S84Calendar, S84CalendarView } from './calendar';

/** Popup calendar attached to an `s84DatepickerInput`. */
@Component({
  selector: 's84-datepicker',
  exportAs: 's84Datepicker',
  imports: [S84Calendar, CdkTrapFocus],
  template: `
    <ng-template #panel>
      <div
        class="s84-datepicker__panel"
        role="dialog"
        cdkTrapFocus
        [attr.aria-label]="intl.calendarLabel"
        [class]="panelClass()"
        (keydown)="onPanelKeydown($event)"
      >
        <s84-calendar
          #calendar
          [selected]="input()?.value() ?? null"
          [startAt]="startAt() ?? input()?.value() ?? null"
          [startView]="startView()"
          [minDate]="input()?.min() ?? null"
          [maxDate]="input()?.max() ?? null"
          [dateFilter]="input()?.dateFilter() ?? null"
          (userSelection)="select($event)"
        />
      </div>
    </ng-template>
  `,
  styles: `
    .s84-datepicker__panel {
      background: var(--s84-surface-container);
      border: 1px solid var(--s84-outline);
      border-radius: var(--s84-radius-md);
      box-shadow: var(--s84-elevation-raised);
      outline: none;
    }
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class S84Datepicker<D = Date> {
  protected readonly intl = inject(S84Intl);
  private readonly injector = inject(Injector);
  private readonly viewContainerRef = inject(ViewContainerRef);

  readonly startAt = input<D | null>(null);
  readonly startView = input<S84CalendarView>('month');
  readonly panelClass = input('');
  readonly opened = output<void>();
  readonly closed = output<void>();

  readonly isOpen = signal(false);
  readonly input = signal<S84DatepickerInput<D> | null>(null);
  private readonly panel = viewChild.required<TemplateRef<unknown>>('panel');
  private readonly calendar = viewChild<S84Calendar<D>>('calendar');
  private overlayRef: OverlayRef | null = null;
  private outsideSub = Subscription.EMPTY;
  private restoreFocus: HTMLElement | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.outsideSub.unsubscribe();
      this.overlayRef?.dispose();
    });
  }

  registerInput(input: S84DatepickerInput<D>): void {
    this.input.set(input);
  }

  open(): void {
    const input = this.input();
    if (this.isOpen() || !input || input.disabled()) return;
    this.restoreFocus = document.activeElement as HTMLElement | null;
    const overlay = (this.overlayRef ??= createOverlayRef(this.injector, {
      positionStrategy: createFlexibleConnectedPositionStrategy(this.injector, input.connectionElement())
        .withPositions([
          { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
          { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
          { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 4 },
        ])
        .withPush(false),
      scrollStrategy: createRepositionScrollStrategy(this.injector),
      panelClass: 's84-datepicker-overlay',
    }));
    overlay.attach(new TemplatePortal(this.panel(), this.viewContainerRef));
    this.isOpen.set(true);
    this.opened.emit();
    this.calendar()?.focusActiveCell();
    this.outsideSub = overlay.outsidePointerEvents().subscribe((event) => {
      if (!input.connectionElement().nativeElement.contains(event.target as Node)) this.close(false);
    });
  }

  close(restoreFocus = true): void {
    if (!this.isOpen()) return;
    this.outsideSub.unsubscribe();
    this.overlayRef?.detach();
    this.isOpen.set(false);
    this.closed.emit();
    if (restoreFocus) this.restoreFocus?.focus();
  }

  toggle(): void {
    if (this.isOpen()) this.close();
    else this.open();
  }

  /** Called by the calendar when the user picks a date. */
  select(date: D): void {
    this.input()?.assign(date);
    this.close();
  }

  protected onPanelKeydown(event: KeyboardEvent): void {
    if (event.keyCode === ESCAPE) {
      event.preventDefault();
      this.close();
    }
  }
}

/**
 * Text input that holds a date, parsed and formatted with `S84DateAdapter`.
 * Validation errors: `s84DatepickerParse`, `s84DatepickerMin`, `s84DatepickerMax`, `s84DatepickerFilter`.
 *
 *   <input s84Input [s84DatepickerInput]="picker" [min]="today" formControlName="expires" />
 *   <s84-datepicker-toggle s84Suffix [for]="picker" />
 *   <s84-datepicker #picker />
 */
@Directive({
  selector: 'input[s84DatepickerInput]',
  exportAs: 's84DatepickerInput',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => S84DatepickerInput), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => S84DatepickerInput), multi: true },
  ],
  host: {
    'aria-haspopup': 'dialog',
    autocomplete: 'off',
    '[attr.aria-expanded]': 'picker().isOpen()',
    '[disabled]': 'disabled()',
    '(input)': 'onInput($any($event.target).value)',
    '(blur)': 'onBlur()',
    '(keydown)': 'onKeydown($event)',
  },
})
export class S84DatepickerInput<D = Date> implements ControlValueAccessor, Validator {
  private readonly element = inject<ElementRef<HTMLInputElement>>(ElementRef);
  private readonly adapter = inject<S84DateAdapter<D>>(S84DateAdapter);
  private readonly formats = inject(S84_DATE_FORMATS);
  private readonly formField = inject(S84_FORM_FIELD, { optional: true });

  readonly picker = input.required<S84Datepicker<D>>({ alias: 's84DatepickerInput' });
  readonly minInput = input<D | string | null>(null, { alias: 'min' });
  readonly maxInput = input<D | string | null>(null, { alias: 'max' });
  readonly dateFilter = input<((date: D) => boolean) | null>(null, { alias: 's84DatepickerFilter' });
  readonly disabledInput = input(false, { alias: 'disabled', transform: booleanAttribute });
  /** Emits when the user types a date or picks one. */
  readonly dateChange = output<D | null>();

  readonly value = signal<D | null>(null);
  readonly min = computed(() => this.toDate(this.minInput()));
  readonly max = computed(() => this.toDate(this.maxInput()));
  private readonly cvaDisabled = signal(false);
  readonly disabled = computed(() => this.disabledInput() || this.cvaDisabled());

  private lastValueValid = true;
  private onChange: (value: D | null) => void = () => {};
  private onTouched: () => void = () => {};
  private onValidatorChange: () => void = () => {};

  constructor() {
    effect(() => this.picker().registerInput(this));
    // Revalidate when constraints change.
    effect(() => {
      this.min();
      this.max();
      this.dateFilter();
      this.onValidatorChange();
    });
    const sub = this.adapter.localeChanges.subscribe(() => this.format(this.value()));
    inject(DestroyRef).onDestroy(() => sub.unsubscribe());
  }

  connectionElement(): ElementRef<HTMLElement> {
    return this.formField?.connectionElement() ?? this.element;
  }

  /** Sets the value from the calendar. */
  assign(date: D): void {
    this.lastValueValid = true;
    this.value.set(date);
    this.format(date);
    this.onChange(date);
    this.onTouched();
    this.dateChange.emit(date);
  }

  writeValue(value: unknown): void {
    const date = this.adapter.getValidDateOrNull(this.adapter.deserialize(value));
    this.lastValueValid = true;
    this.value.set(date);
    this.format(date);
  }
  registerOnChange(fn: (value: D | null) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.cvaDisabled.set(disabled);
  }

  validate(control: AbstractControl): ValidationErrors | null {
    if (!this.lastValueValid) return { s84DatepickerParse: { text: this.element.nativeElement.value } };
    const value = this.adapter.getValidDateOrNull(this.adapter.deserialize(control.value));
    if (!value) return null;
    const min = this.min();
    const max = this.max();
    const filter = this.dateFilter();
    if (min && this.adapter.compareDate(value, min) < 0) return { s84DatepickerMin: { min, actual: value } };
    if (max && this.adapter.compareDate(value, max) > 0) return { s84DatepickerMax: { max, actual: value } };
    if (filter && !filter(value)) return { s84DatepickerFilter: true };
    return null;
  }

  protected onInput(text: string): void {
    const parsed = this.adapter.parse(text, this.formats.parse.dateInput);
    this.lastValueValid = !parsed || this.adapter.isValid(parsed);
    const date = this.adapter.getValidDateOrNull(parsed);
    if (!this.adapter.sameDate(date, this.value())) {
      this.value.set(date);
      this.onChange(date);
      this.dateChange.emit(date);
    } else if (!this.lastValueValid || !text) {
      // Same model value but the text became invalid (or empty): revalidate.
      this.onValidatorChange();
    }
  }

  protected onBlur(): void {
    if (this.value()) this.format(this.value());
    this.onTouched();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.altKey && event.keyCode === DOWN_ARROW && !this.element.nativeElement.readOnly) {
      event.preventDefault();
      this.picker().open();
    }
  }

  private format(date: D | null): void {
    this.element.nativeElement.value =
      date && this.adapter.isValid(date) ? this.adapter.format(date, this.formats.display.dateInput) : '';
  }

  private toDate(value: D | string | null): D | null {
    return this.adapter.getValidDateOrNull(this.adapter.deserialize(value));
  }
}

/** Calendar keycap that opens a datepicker. Use it as `s84Suffix` or `s84FieldAction`. */
@Component({
  selector: 's84-datepicker-toggle',
  exportAs: 's84DatepickerToggle',
  imports: [S84Icon],
  template: `
    <button
      type="button"
      [class]="classes()"
      [disabled]="disabled() || !!for().input()?.disabled()"
      [attr.aria-label]="intl.openCalendar"
      aria-haspopup="dialog"
      [attr.aria-expanded]="for().isOpen()"
      (click)="for().toggle()"
    >
      <s84-icon>calendar_month</s84-icon>
    </button>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 's84-datepicker-toggle', style: 'display: contents' },
})
export class S84DatepickerToggle<D = Date> {
  protected readonly intl = inject(S84Intl);
  readonly for = input.required<S84Datepicker<D>>();
  /** `text` sits inside the well (suffix); `keycap` stands next to it (field action). */
  readonly appearance = input<S84ButtonAppearance>('text');
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly classes = computed(
    () =>
      s84ButtonClasses({ appearance: this.appearance(), color: 'neutral', icon: true }) +
      (this.appearance() === 'text' ? ' s84-datepicker-toggle__button--inline' : ''),
  );

  constructor() {
    inject(_CdkPrivateStyleLoader).load(_S84ButtonStyles);
  }
}

export const S84_DATEPICKER = [S84Datepicker, S84DatepickerInput, S84DatepickerToggle] as const;
