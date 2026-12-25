import {
  DOWN_ARROW,
  END,
  ENTER,
  HOME,
  LEFT_ARROW,
  PAGE_DOWN,
  PAGE_UP,
  RIGHT_ARROW,
  SPACE,
  UP_ARROW,
} from '@angular/cdk/keycodes';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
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
import { S84_DATE_FORMATS, S84DateAdapter, S84Intl } from '@xutyxd/shell-84/core';
import { S84Icon } from '@xutyxd/shell-84/icon';

export type S84CalendarView = 'month' | 'year' | 'multi-year';

/** Years shown per page of the multi-year view. */
export const S84_YEARS_PER_PAGE = 24;
const YEARS_PER_ROW = 4;

interface Cell<D> {
  date: D;
  label: string;
  ariaLabel: string;
  enabled: boolean;
  selected: boolean;
  today: boolean;
  active: boolean;
}

/**
 * Calendar with month, year and multi-year views. Used by `s84-datepicker`, usable inline.
 *
 *   <s84-calendar [(selected)]="date" [minDate]="today" />
 */
@Component({
  selector: 's84-calendar',
  exportAs: 's84Calendar',
  imports: [S84Icon],
  template: `
    <div class="s84-calendar__header">
      <button type="button" class="s84-calendar__period" [attr.aria-label]="periodLabel() + ', ' + periodButtonLabel()"
        (click)="toggleView()">
        {{ periodLabel() }}
        <s84-icon [size]="16">{{ view() === 'month' ? 'expand_more' : 'expand_less' }}</s84-icon>
      </button>
      <span class="s84-calendar__spacer"></span>
      <button type="button" class="s84-calendar__nav" [attr.aria-label]="previousLabel()"
        [disabled]="!canGoPrevious()" (click)="step(-1)">
        <s84-icon [size]="18">chevron_left</s84-icon>
      </button>
      <button type="button" class="s84-calendar__nav" [attr.aria-label]="nextLabel()"
        [disabled]="!canGoNext()" (click)="step(1)">
        <s84-icon [size]="18">chevron_right</s84-icon>
      </button>
    </div>

    <div class="s84-calendar__live" aria-live="polite">{{ periodLabel() }}</div>

    <table class="s84-calendar__table" role="grid" [attr.aria-label]="periodLabel()" (keydown)="onKeydown($event)">
      @if (view() === 'month') {
        <thead>
          <tr>
            @for (day of weekdays(); track $index) {
              <th scope="col" [attr.abbr]="day.long">
                <span class="cdk-visually-hidden">{{ day.long }}</span><span aria-hidden="true">{{ day.narrow }}</span>
              </th>
            }
          </tr>
        </thead>
      }
      <tbody>
        @for (row of rows(); track $index) {
          <tr role="row">
            @for (cell of row; track $index) {
              @if (cell) {
                <td role="gridcell" [attr.aria-selected]="cell.selected">
                  <button
                    type="button"
                    class="s84-calendar__cell"
                    [class.s84-calendar__cell--selected]="cell.selected"
                    [class.s84-calendar__cell--today]="cell.today"
                    [class.s84-calendar__cell--active]="cell.active"
                    [attr.tabindex]="cell.active ? 0 : -1"
                    [attr.aria-label]="cell.ariaLabel"
                    [attr.aria-current]="cell.today ? 'date' : null"
                    [attr.aria-disabled]="!cell.enabled || null"
                    [attr.data-active]="cell.active || null"
                    (click)="pick(cell)"
                    (focus)="activeDate.set(cell.date)"
                  >
                    {{ cell.label }}
                  </button>
                </td>
              } @else {
                <td aria-hidden="true"></td>
              }
            }
          </tr>
        }
      </tbody>
    </table>
  `,
  styleUrl: 'calendar.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 's84-calendar',
    '[class.s84-calendar--month]': 'view() === "month"',
  },
})
export class S84Calendar<D = Date> {
  private readonly adapter = inject<S84DateAdapter<D>>(S84DateAdapter);
  private readonly formats = inject(S84_DATE_FORMATS);
  private readonly intl = inject(S84Intl);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);

  readonly selected = model<D | null>(null);
  readonly startAt = input<D | null>(null);
  readonly startView = input<S84CalendarView>('month');
  readonly minDate = input<D | null>(null);
  readonly maxDate = input<D | null>(null);
  /** Return false to disable a date. */
  readonly dateFilter = input<((date: D) => boolean) | null>(null);
  /** Emits when the user picks a day (also when re-picking the selected one). */
  readonly userSelection = output<D>();

  readonly view = signal<S84CalendarView>('month');
  readonly activeDate = signal<D>(this.adapter.today());

  private readonly todayDate = this.adapter.today();

  protected readonly weekdays = computed(() => {
    const first = this.adapter.getFirstDayOfWeek();
    const narrow = this.adapter.getDayOfWeekNames('narrow');
    const long = this.adapter.getDayOfWeekNames('long');
    return narrow.map((_, i) => ({ narrow: narrow[(i + first) % 7], long: long[(i + first) % 7] }));
  });

  protected readonly periodLabel = computed(() => {
    const date = this.activeDate();
    switch (this.view()) {
      case 'month':
        return this.adapter.format(date, this.formats.display.monthYearLabel).toLocaleUpperCase();
      case 'year':
        return this.adapter.getYearName(date);
      default: {
        const start = this.multiYearStart(date);
        return `${start} – ${start + S84_YEARS_PER_PAGE - 1}`;
      }
    }
  });

  protected readonly periodButtonLabel = computed(() =>
    this.view() === 'month' ? this.intl.switchToYearView : this.intl.switchToMonthView,
  );
  protected readonly previousLabel = computed(() =>
    ({ month: this.intl.previousMonth, year: this.intl.previousYear, 'multi-year': this.intl.previousYears })[
      this.view()
    ],
  );
  protected readonly nextLabel = computed(() =>
    ({ month: this.intl.nextMonth, year: this.intl.nextYear, 'multi-year': this.intl.nextYears })[this.view()],
  );

  protected readonly rows = computed<(Cell<D> | null)[][]>(() => {
    const view = this.view();
    if (view === 'month') return this.monthRows();
    return chunk(view === 'year' ? this.yearCells() : this.multiYearCells(), YEARS_PER_ROW);
  });

  constructor() {
    effect(() => {
      const start = this.startAt() ?? this.selected();
      const startView = this.startView();
      untracked(() => {
        this.view.set(startView);
        if (start && this.adapter.isValid(start)) this.activeDate.set(this.clamp(start));
        else this.activeDate.set(this.clamp(this.adapter.today()));
      });
    });
  }

  /** Moves keyboard focus to the active cell. */
  focusActiveCell(): void {
    afterNextRender(
      () => this.element.nativeElement.querySelector<HTMLElement>('[data-active]')?.focus(),
      { injector: this.injector },
    );
  }

  protected toggleView(): void {
    this.view.set(this.view() === 'month' ? 'multi-year' : 'month');
  }

  protected step(direction: 1 | -1): void {
    const date = this.activeDate();
    const a = this.adapter;
    const next = {
      month: () => a.addCalendarMonths(date, direction),
      year: () => a.addCalendarYears(date, direction),
      'multi-year': () => a.addCalendarYears(date, direction * S84_YEARS_PER_PAGE),
    }[this.view()]();
    this.activeDate.set(this.clamp(next));
  }

  protected canGoPrevious(): boolean {
    const min = this.minDate();
    return !min || !this.samePeriod(this.activeDate(), min) && this.adapter.compareDate(this.activeDate(), min) > 0;
  }

  protected canGoNext(): boolean {
    const max = this.maxDate();
    return !max || !this.samePeriod(this.activeDate(), max) && this.adapter.compareDate(this.activeDate(), max) < 0;
  }

  protected pick(cell: Cell<D>): void {
    if (!cell.enabled) return;
    const view = this.view();
    this.activeDate.set(cell.date);
    if (view === 'month') {
      this.selected.set(cell.date);
      this.userSelection.emit(cell.date);
    } else {
      this.view.set(view === 'multi-year' ? 'year' : 'month');
      this.focusActiveCell();
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    const a = this.adapter;
    const date = this.activeDate();
    const view = this.view();
    const page = view === 'month' ? 1 : view === 'year' ? 1 : S84_YEARS_PER_PAGE;
    let next: D | null = null;

    switch (event.keyCode) {
      case LEFT_ARROW:
        next = this.move(date, -1);
        break;
      case RIGHT_ARROW:
        next = this.move(date, 1);
        break;
      case UP_ARROW:
        next = this.move(date, view === 'month' ? -7 : -YEARS_PER_ROW);
        break;
      case DOWN_ARROW:
        next = this.move(date, view === 'month' ? 7 : YEARS_PER_ROW);
        break;
      case HOME:
        next =
          view === 'month'
            ? a.addCalendarDays(date, 1 - a.getDate(date))
            : view === 'year'
              ? a.addCalendarMonths(date, -a.getMonth(date))
              : a.addCalendarYears(date, this.multiYearStart(date) - a.getYear(date));
        break;
      case END:
        next =
          view === 'month'
            ? a.addCalendarDays(date, a.getNumDaysInMonth(date) - a.getDate(date))
            : view === 'year'
              ? a.addCalendarMonths(date, 11 - a.getMonth(date))
              : a.addCalendarYears(
                  date,
                  this.multiYearStart(date) + S84_YEARS_PER_PAGE - 1 - a.getYear(date),
                );
        break;
      case PAGE_UP:
      case PAGE_DOWN: {
        const dir = event.keyCode === PAGE_UP ? -1 : 1;
        next =
          view === 'month' && !event.altKey
            ? a.addCalendarMonths(date, dir)
            : a.addCalendarYears(date, dir * (view === 'multi-year' ? page : event.altKey && view === 'year' ? 10 : 1));
        break;
      }
      case ENTER:
      case SPACE: {
        event.preventDefault();
        const cell = this.rows()
          .flat()
          .find((c) => c?.active);
        if (cell) this.pick(cell);
        return;
      }
      default:
        return;
    }
    event.preventDefault();
    this.activeDate.set(this.clamp(next));
    this.focusActiveCell();
  }

  private move(date: D, amount: number): D {
    const a = this.adapter;
    return { month: () => a.addCalendarDays(date, amount), year: () => a.addCalendarMonths(date, amount), 'multi-year': () => a.addCalendarYears(date, amount) }[
      this.view()
    ]();
  }

  private monthRows(): (Cell<D> | null)[][] {
    const a = this.adapter;
    const active = this.activeDate();
    const year = a.getYear(active);
    const month = a.getMonth(active);
    const first = a.createDate(year, month, 1);
    const offset = (7 + a.getDayOfWeek(first) - a.getFirstDayOfWeek()) % 7;
    const names = a.getDateNames();
    const cells: (Cell<D> | null)[] = Array.from({ length: offset }, () => null);
    for (let day = 1; day <= a.getNumDaysInMonth(first); day++) {
      const date = a.createDate(year, month, day);
      cells.push({
        date,
        label: names[day - 1],
        ariaLabel: a.format(date, this.formats.display.dateA11yLabel),
        enabled: this.isEnabled(date),
        selected: a.sameDate(date, this.selected()),
        today: a.sameDate(date, this.todayDate),
        active: a.sameDate(date, active),
      });
    }
    while (cells.length % 7) cells.push(null);
    return chunk(cells, 7);
  }

  private yearCells(): Cell<D>[] {
    const a = this.adapter;
    const active = this.activeDate();
    const year = a.getYear(active);
    const names = a.getMonthNames('short');
    const selected = this.selected();
    return names.map((name, month) => {
      const date = a.createDate(year, month, Math.min(a.getDate(active), daysIn(a, year, month)));
      return {
        date,
        label: name.toLocaleUpperCase(),
        ariaLabel: a.format(date, this.formats.display.monthYearA11yLabel),
        enabled: this.isPeriodEnabled(year, month),
        selected: !!selected && a.getYear(selected) === year && a.getMonth(selected) === month,
        today: a.getYear(this.todayDate) === year && a.getMonth(this.todayDate) === month,
        active: month === a.getMonth(active),
      };
    });
  }

  private multiYearCells(): Cell<D>[] {
    const a = this.adapter;
    const active = this.activeDate();
    const start = this.multiYearStart(active);
    const selected = this.selected();
    return Array.from({ length: S84_YEARS_PER_PAGE }, (_, i) => {
      const year = start + i;
      const month = a.getMonth(active);
      const date = a.createDate(year, month, Math.min(a.getDate(active), daysIn(a, year, month)));
      return {
        date,
        label: a.getYearName(date),
        ariaLabel: a.getYearName(date),
        enabled: this.isPeriodEnabled(year),
        selected: !!selected && a.getYear(selected) === year,
        today: a.getYear(this.todayDate) === year,
        active: year === a.getYear(active),
      };
    });
  }

  private multiYearStart(date: D): number {
    const year = this.adapter.getYear(date);
    return year - (((year % S84_YEARS_PER_PAGE) + S84_YEARS_PER_PAGE) % S84_YEARS_PER_PAGE);
  }

  private isEnabled(date: D): boolean {
    const a = this.adapter;
    const min = this.minDate();
    const max = this.maxDate();
    const filter = this.dateFilter();
    return (
      (!min || a.compareDate(date, min) >= 0) &&
      (!max || a.compareDate(date, max) <= 0) &&
      (!filter || filter(date))
    );
  }

  /** Whether any day of a year (or month) is inside min/max. */
  private isPeriodEnabled(year: number, month?: number): boolean {
    const a = this.adapter;
    const min = this.minDate();
    const max = this.maxDate();
    const key = (y: number, m: number) => y * 12 + m;
    if (min && key(year, month ?? 11) < key(a.getYear(min), month === undefined ? 0 : a.getMonth(min))) {
      return false;
    }
    if (max && key(year, month ?? 0) > key(a.getYear(max), month === undefined ? 11 : a.getMonth(max))) {
      return false;
    }
    return true;
  }

  private samePeriod(a: D, b: D): boolean {
    const ad = this.adapter;
    switch (this.view()) {
      case 'month':
        return ad.getYear(a) === ad.getYear(b) && ad.getMonth(a) === ad.getMonth(b);
      case 'year':
        return ad.getYear(a) === ad.getYear(b);
      default:
        return this.multiYearStart(a) === this.multiYearStart(b);
    }
  }

  private clamp(date: D): D {
    return this.adapter.clampDate(date, this.minDate(), this.maxDate());
  }
}

function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) rows.push(items.slice(i, i + size));
  return rows;
}

function daysIn<D>(adapter: S84DateAdapter<D>, year: number, month: number): number {
  return adapter.getNumDaysInMonth(adapter.createDate(year, month, 1));
}
