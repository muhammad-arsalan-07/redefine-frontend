import { afterEach, describe, expect, it, vi } from 'vitest';
import { WEEK_STARTS_ON } from './config';
import {
  addDays,
  compareDateKeys,
  formatDateKey,
  getMonthGrid,
  getMonthLabel,
  getTodayKey,
  getWeekdayLabels,
  isAfterDateKey,
  isBeforeDateKey,
  parseDateKey,
  toDateKey,
} from './dates';

afterEach(() => {
  vi.useRealTimers();
});

describe('toDateKey', () => {
  it('keeps strict date-only values unchanged', () => {
    expect(toDateKey('2026-12-14')).toBe('2026-12-14');
    expect(toDateKey('2024-02-29')).toBe('2024-02-29');
  });

  it('reads UTC midnight and values around midnight in UTC', () => {
    expect(toDateKey('2026-12-14T00:00:00.000Z')).toBe('2026-12-14');
    expect(toDateKey('2026-12-13T23:59:59.999Z')).toBe('2026-12-13');
    expect(toDateKey('2026-12-14T00:00:00.001Z')).toBe('2026-12-14');
    expect(toDateKey('2026-12-14T23:30:00+05:00')).toBe('2026-12-14');
    expect(toDateKey('2026-12-14T23:30:00-05:00')).toBe('2026-12-15');
    expect(toDateKey('2026-12-14T00:00:00')).toBe('2026-12-14');
    expect(toDateKey(new Date('2026-12-14T00:00:00.000Z'))).toBe('2026-12-14');
  });

  it('handles month boundaries without local-time drift', () => {
    expect(toDateKey('2026-12-31T23:59:59.000Z')).toBe('2026-12-31');
    expect(toDateKey('2027-01-01T00:00:00.000Z')).toBe('2027-01-01');
    expect(toDateKey('2024-02-29T12:00:00.000Z')).toBe('2024-02-29');
  });

  it('returns null for missing or impossible values', () => {
    expect(toDateKey(undefined)).toBeNull();
    expect(toDateKey(null)).toBeNull();
    expect(toDateKey('')).toBeNull();
    expect(toDateKey('2026-02-30')).toBeNull();
    expect(toDateKey('14-12-2026')).toBeNull();
    expect(toDateKey(new Date('invalid'))).toBeNull();
  });
});

describe('parseDateKey and formatDateKey', () => {
  it('round-trips valid keys at UTC midnight', () => {
    const parsed = parseDateKey('2026-12-14');
    expect(parsed?.toISOString()).toBe('2026-12-14T00:00:00.000Z');
    expect(formatDateKey(2026, 11, 14)).toBe('2026-12-14');
  });

  it('rejects invalid calendar dates and shapes', () => {
    expect(parseDateKey('2025-02-29')).toBeNull();
    expect(parseDateKey('2026-13-01')).toBeNull();
    expect(parseDateKey('2026-12-14T00:00:00Z')).toBeNull();
    expect(parseDateKey(20_261_214)).toBeNull();
  });
});

describe('addDays', () => {
  it('uses UTC arithmetic across leap days, months and years', () => {
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDays('2024-02-28', 2)).toBe('2024-03-01');
    expect(addDays('2025-02-28', 1)).toBe('2025-03-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
  });

  it('returns null for an invalid key', () => {
    expect(addDays('not-a-date', 1)).toBeNull();
    expect(addDays('2026-02-30', 1)).toBeNull();
  });
});

describe('getMonthGrid', () => {
  const weekStartsOnValues = [0, 1];

  const monthsByWeekday = (() => {
    const found = new Map<number, { year: number; month: number }>();
    for (let year = 2025; year <= 2027 && found.size < 7; year += 1) {
      for (let month = 0; month < 12 && found.size < 7; month += 1) {
        const weekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
        if (!found.has(weekday)) found.set(weekday, { year, month });
      }
    }
    return found;
  })();

  it('covers a month starting on each weekday with whole weeks', () => {
    expect(monthsByWeekday.size).toBe(7);

    for (const weekStartsOn of weekStartsOnValues) {
      for (const { year, month } of monthsByWeekday.values()) {
        const grid = getMonthGrid(year, month, weekStartsOn);
        const flat = grid.flat();

        expect(flat.length % 7).toBe(0);
        expect(grid.length).toBe(flat.length / 7);
        expect(grid.every((week) => week.length === 7)).toBe(true);
        expect(parseDateKey(flat[0])?.getUTCDay()).toBe(weekStartsOn);
        expect(flat.every((key) => parseDateKey(key) !== null)).toBe(true);

        const firstOfMonth = formatDateKey(year, month, 1);
        const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
        const leading = flat.indexOf(firstOfMonth);
        expect(leading).toBeGreaterThanOrEqual(0);
        expect(flat).toContain(formatDateKey(year, month, daysInMonth));
        expect(flat.length - leading - daysInMonth).toBeGreaterThanOrEqual(0);
        expect(flat.length - leading - daysInMonth).toBeLessThan(7);

        for (let index = 1; index < flat.length; index += 1) {
          expect(addDays(flat[index - 1], 1)).toBe(flat[index]);
        }
      }
    }
  });

  it('includes the correct neighbouring days for leap and non-leap Februaries', () => {
    for (const [year, daysInMonth] of [
      [2024, 29],
      [2025, 28],
    ]) {
      for (const weekStartsOn of weekStartsOnValues) {
        const grid = getMonthGrid(year, 1, weekStartsOn);
        const flat = grid.flat();
        const firstOfMonth = formatDateKey(year, 1, 1);
        const leading = flat.indexOf(firstOfMonth);
        const trailing = flat.length - leading - daysInMonth;

        expect(flat.filter((key) => key.startsWith(`${year}-02-`))).toHaveLength(daysInMonth);
        if (leading > 0) {
          expect(flat.slice(0, leading)).toEqual(
            Array.from({ length: leading }, (_, index) =>
              formatDateKey(year, 0, 31 - leading + 1 + index),
            ),
          );
        }
        if (trailing > 0) {
          expect(flat.slice(-trailing)).toEqual(
            Array.from({ length: trailing }, (_, index) => formatDateKey(year, 2, index + 1)),
          );
        }
      }
    }
  });

  it('honours the configured Monday start and rejects invalid months', () => {
    expect(WEEK_STARTS_ON).toBe(1);
    const grid = getMonthGrid(2026, 11, WEEK_STARTS_ON);
    expect(parseDateKey(grid[0][0])?.getUTCDay()).toBe(1);
    expect(getMonthGrid(2026, 12, WEEK_STARTS_ON)).toEqual([]);
    expect(getMonthGrid(Number.NaN, 0, WEEK_STARTS_ON)).toEqual([]);
  });
});

describe('labels, today and comparisons', () => {
  it('formats month and weekday labels in UTC', () => {
    expect(getMonthLabel(2026, 0, 'en-US')).toBe('January');
    expect(getMonthLabel(2024, 1, 'en-US')).toBe('February');
    expect(getWeekdayLabels(1, 'en-US')).toEqual([
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
      'Sun',
    ]);
    expect(getWeekdayLabels(0, 'en-US')[0]).toBe('Sun');
  });

  it('gets today from the local calendar date', () => {
    const instant = new Date('2026-12-14T23:30:00Z');
    vi.useFakeTimers();
    vi.setSystemTime(instant);

    expect(getTodayKey()).toBe(
      formatDateKey(instant.getFullYear(), instant.getMonth(), instant.getDate()),
    );
  });

  it('compares keys chronologically', () => {
    expect(compareDateKeys('2026-12-13', '2026-12-14')).toBe(-1);
    expect(compareDateKeys('2026-12-14', '2026-12-14')).toBe(0);
    expect(compareDateKeys('2027-01-01', '2026-12-31')).toBe(1);
    expect(isBeforeDateKey('2026-12-13', '2026-12-14')).toBe(true);
    expect(isAfterDateKey('2027-01-01', '2026-12-31')).toBe(true);
    expect(isBeforeDateKey('2026-12-14', '2026-12-14')).toBe(false);
  });
});
