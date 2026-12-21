import { inject, Injectable, InjectionToken, LOCALE_ID, Provider, Type } from '@angular/core';
import { Subject } from 'rxjs';

/** Display formats a date adapter understands. The native adapter uses Intl options. */
export interface S84DateFormats {
  parse: { dateInput: unknown };
  display: {
    dateInput: unknown;
    monthYearLabel: unknown;
    monthLabel: unknown;
    dateA11yLabel: unknown;
    monthYearA11yLabel: unknown;
  };
}

export const S84_DATE_FORMATS = new InjectionToken<S84DateFormats>('S84_DATE_FORMATS', {
  providedIn: 'root',
  factory: () => S84_NATIVE_DATE_FORMATS,
});

export const S84_NATIVE_DATE_FORMATS: S84DateFormats = {
  parse: { dateInput: null },
  display: {
    dateInput: { year: 'numeric', month: '2-digit', day: '2-digit' },
    monthYearLabel: { year: 'numeric', month: 'short' },
    monthLabel: { month: 'short' },
    dateA11yLabel: { year: 'numeric', month: 'long', day: 'numeric' },
    monthYearA11yLabel: { year: 'numeric', month: 'long' },
  },
};

/**
 * Abstraction over a date implementation, modeled after Angular Material's DateAdapter so other
 * libraries (Luxon, date-fns, Temporal) can be plugged in. Defaults to `S84NativeDateAdapter`.
 */
@Injectable({ providedIn: 'root', useFactory: () => new S84NativeDateAdapter() })
export abstract class S84DateAdapter<D = Date> {
  protected locale: string = inject(LOCALE_ID);
  /** Emits when the locale changes. */
  readonly localeChanges = new Subject<void>();

  abstract getYear(date: D): number;
  abstract getMonth(date: D): number;
  abstract getDate(date: D): number;
  abstract getDayOfWeek(date: D): number;
  abstract getMonthNames(style: 'long' | 'short' | 'narrow'): string[];
  abstract getDateNames(): string[];
  abstract getDayOfWeekNames(style: 'long' | 'short' | 'narrow'): string[];
  abstract getYearName(date: D): string;
  abstract getFirstDayOfWeek(): number;
  abstract getNumDaysInMonth(date: D): number;
  abstract clone(date: D): D;
  abstract createDate(year: number, month: number, date: number): D;
  abstract today(): D;
  abstract parse(value: unknown, parseFormat: unknown): D | null;
  abstract format(date: D, displayFormat: unknown): string;
  abstract addCalendarYears(date: D, years: number): D;
  abstract addCalendarMonths(date: D, months: number): D;
  abstract addCalendarDays(date: D, days: number): D;
  abstract toIso8601(date: D): string;
  abstract isDateInstance(obj: unknown): obj is D;
  abstract isValid(date: D): boolean;
  abstract invalid(): D;

  setLocale(locale: string): void {
    this.locale = locale;
    this.localeChanges.next();
  }

  /** Converts model values (ISO strings included) into dates. Unknown values become invalid. */
  deserialize(value: unknown): D | null {
    if (value == null || (this.isDateInstance(value) && this.isValid(value))) {
      return (value as D) ?? null;
    }
    return this.invalid();
  }

  getValidDateOrNull(obj: unknown): D | null {
    return this.isDateInstance(obj) && this.isValid(obj) ? obj : null;
  }

  compareDate(first: D, second: D): number {
    return (
      this.getYear(first) - this.getYear(second) ||
      this.getMonth(first) - this.getMonth(second) ||
      this.getDate(first) - this.getDate(second)
    );
  }

  sameDate(first: D | null, second: D | null): boolean {
    if (first && second) {
      const firstValid = this.isValid(first);
      const secondValid = this.isValid(second);
      return firstValid && secondValid ? !this.compareDate(first, second) : firstValid === secondValid;
    }
    return first === second;
  }

  clampDate(date: D, min?: D | null, max?: D | null): D {
    if (min && this.compareDate(date, min) < 0) return min;
    if (max && this.compareDate(date, max) > 0) return max;
    return date;
  }
}

const ISO_8601 = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;

/** Date adapter for the native `Date`, localized with `Intl`. */
@Injectable()
export class S84NativeDateAdapter extends S84DateAdapter<Date> {
  getYear(date: Date) {
    return date.getFullYear();
  }
  getMonth(date: Date) {
    return date.getMonth();
  }
  getDate(date: Date) {
    return date.getDate();
  }
  getDayOfWeek(date: Date) {
    return date.getDay();
  }

  getMonthNames(style: 'long' | 'short' | 'narrow'): string[] {
    const fmt = new Intl.DateTimeFormat(this.locale, { month: style, timeZone: 'utc' });
    return range(12, (i) => this.stripRtl(fmt.format(new Date(Date.UTC(2017, i, 1)))));
  }

  getDateNames(): string[] {
    const fmt = new Intl.DateTimeFormat(this.locale, { day: 'numeric', timeZone: 'utc' });
    return range(31, (i) => this.stripRtl(fmt.format(new Date(Date.UTC(2017, 0, i + 1)))));
  }

  getDayOfWeekNames(style: 'long' | 'short' | 'narrow'): string[] {
    const fmt = new Intl.DateTimeFormat(this.locale, { weekday: style, timeZone: 'utc' });
    return range(7, (i) => this.stripRtl(fmt.format(new Date(Date.UTC(2017, 0, i + 1)))));
  }

  getYearName(date: Date): string {
    const fmt = new Intl.DateTimeFormat(this.locale, { year: 'numeric', timeZone: 'utc' });
    return this.stripRtl(this.formatUtc(fmt, date));
  }

  getFirstDayOfWeek(): number {
    try {
      const info = (new Intl.Locale(this.locale) as Intl.Locale & {
        getWeekInfo?: () => { firstDay: number };
        weekInfo?: { firstDay: number };
      });
      const firstDay = (info.getWeekInfo?.() ?? info.weekInfo)?.firstDay;
      if (firstDay) return firstDay % 7; // Intl uses 1 (Mon) … 7 (Sun)
    } catch {
      // Fall through to the default below.
    }
    return /^en-(US|CA)|^(ja|zh|ko|he|pt-BR)/.test(this.locale) ? 0 : 1;
  }

  getNumDaysInMonth(date: Date): number {
    return this.getDate(this.createDateUnsafe(this.getYear(date), this.getMonth(date) + 1, 0));
  }

  clone(date: Date): Date {
    return new Date(date.getTime());
  }

  createDate(year: number, month: number, date: number): Date {
    if (month < 0 || month > 11 || date < 1) return this.invalid();
    const result = this.createDateUnsafe(year, month, date);
    return result.getMonth() === month ? result : this.invalid();
  }

  today(): Date {
    return new Date();
  }

  /** Accepts dates, timestamps, ISO strings and numeric dates written in the locale's order. */
  parse(value: unknown): Date | null {
    if (value == null || value === '') return null;
    if (value instanceof Date) return this.clone(value);
    if (typeof value === 'number') return new Date(value);
    if (typeof value !== 'string') return this.invalid();

    const text = value.trim();
    if (ISO_8601.test(text)) return this.deserialize(text);

    const numbers = text.split(/[^\d]+/).filter(Boolean).map(Number);
    if (numbers.length === 3) {
      const order = this.localeOrder();
      const part = (type: string) => numbers[order.indexOf(type)];
      let year = part('year');
      if (year < 100) year += 2000;
      return this.createDate(year, part('month') - 1, part('day'));
    }
    const parsed = Date.parse(text);
    return isNaN(parsed) ? this.invalid() : new Date(parsed);
  }

  format(date: Date, displayFormat: Intl.DateTimeFormatOptions): string {
    if (!this.isValid(date)) throw Error('S84NativeDateAdapter: cannot format an invalid date.');
    const fmt = new Intl.DateTimeFormat(this.locale, { ...displayFormat, timeZone: 'utc' });
    return this.stripRtl(this.formatUtc(fmt, date));
  }

  addCalendarYears(date: Date, years: number): Date {
    return this.addCalendarMonths(date, years * 12);
  }

  addCalendarMonths(date: Date, months: number): Date {
    let result = this.createDateUnsafe(
      this.getYear(date),
      this.getMonth(date) + months,
      this.getDate(date),
    );
    // Clamp overflow: Jan 31 + 1 month → Feb 28/29, not Mar 3.
    if (this.getMonth(result) !== (((this.getMonth(date) + months) % 12) + 12) % 12) {
      result = this.createDateUnsafe(this.getYear(result), this.getMonth(result), 0);
    }
    return result;
  }

  addCalendarDays(date: Date, days: number): Date {
    return this.createDateUnsafe(this.getYear(date), this.getMonth(date), this.getDate(date) + days);
  }

  toIso8601(date: Date): string {
    return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
  }

  override deserialize(value: unknown): Date | null {
    if (typeof value === 'string') {
      if (!value) return null;
      if (ISO_8601.test(value)) {
        // Date-only ISO strings are local dates, not UTC midnight.
        const [y, m, d] = value.slice(0, 10).split('-').map(Number);
        const date = value.length === 10 ? this.createDate(y, m - 1, d) : new Date(value);
        if (this.isValid(date)) return date;
      }
    }
    return super.deserialize(value);
  }

  isDateInstance(obj: unknown): obj is Date {
    return obj instanceof Date;
  }

  isValid(date: Date): boolean {
    return !isNaN(date.getTime());
  }

  invalid(): Date {
    return new Date(NaN);
  }

  /** Order of day/month/year in numeric dates of the current locale. */
  private localeOrder(): string[] {
    return new Intl.DateTimeFormat(this.locale)
      .formatToParts(new Date(2000, 10, 22))
      .map((part) => part.type)
      .filter((type) => type === 'day' || type === 'month' || type === 'year');
  }

  private createDateUnsafe(year: number, month: number, date: number): Date {
    const result = new Date();
    result.setFullYear(year, month, date);
    result.setHours(0, 0, 0, 0);
    return result;
  }

  private formatUtc(fmt: Intl.DateTimeFormat, date: Date): string {
    const d = new Date();
    d.setUTCFullYear(date.getFullYear(), date.getMonth(), date.getDate());
    d.setUTCHours(date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds());
    return fmt.format(d);
  }

  private stripRtl(text: string): string {
    return text.replace(/[\u200e\u200f]/g, '');
  }
}

/** Uses a custom date adapter (and optionally formats) for every Shell 84 date component. */
export function provideS84DateAdapter<D>(
  adapter: Type<S84DateAdapter<D>>,
  formats: S84DateFormats = S84_NATIVE_DATE_FORMATS,
): Provider[] {
  return [
    { provide: S84DateAdapter, useClass: adapter },
    { provide: S84_DATE_FORMATS, useValue: formats },
  ];
}

function range<T>(length: number, fn: (index: number) => T): T[] {
  return Array.from({ length }, (_, i) => fn(i));
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}
