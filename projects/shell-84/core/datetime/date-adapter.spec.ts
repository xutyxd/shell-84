import { TestBed } from '@angular/core/testing';
import { S84DateAdapter, S84NativeDateAdapter } from './date-adapter';

describe('S84NativeDateAdapter', () => {
  let adapter: S84DateAdapter<Date>;

  beforeEach(() => {
    adapter = TestBed.inject(S84DateAdapter) as S84DateAdapter<Date>;
    adapter.setLocale('en-US');
  });

  it('is the default adapter', () => {
    expect(adapter).toBeInstanceOf(S84NativeDateAdapter);
  });

  it('parses numeric dates in the locale order', () => {
    const date = adapter.parse('12/24/2026', null)!;
    expect([adapter.getYear(date), adapter.getMonth(date), adapter.getDate(date)]).toEqual([2026, 11, 24]);
  });

  it('marks unparseable text as an invalid date', () => {
    const date = adapter.parse('not a date', null);
    expect(date && adapter.isValid(date)).toBe(false);
  });

  it('clamps the day when adding months', () => {
    const jan31 = adapter.createDate(2026, 0, 31);
    expect(adapter.getDate(adapter.addCalendarMonths(jan31, 1))).toBe(28);
  });

  it('round-trips ISO 8601 strings', () => {
    const date = adapter.createDate(2026, 4, 9);
    expect(adapter.toIso8601(date)).toBe('2026-05-09');
    expect(adapter.sameDate(adapter.deserialize('2026-05-09'), date)).toBe(true);
  });

  it('clamps to min and max', () => {
    const min = adapter.createDate(2026, 0, 1);
    const max = adapter.createDate(2026, 11, 31);
    expect(adapter.sameDate(adapter.clampDate(adapter.createDate(2025, 5, 1), min, max), min)).toBe(true);
    expect(adapter.sameDate(adapter.clampDate(adapter.createDate(2027, 5, 1), min, max), max)).toBe(true);
  });
});
