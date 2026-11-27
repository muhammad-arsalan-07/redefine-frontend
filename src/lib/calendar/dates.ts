/**
 * Calendar date keys are `YYYY-MM-DD` UTC calendar dates.
 *
 * Date-only API values are already calendar dates and are never converted
 * through local time; timestamp values are read with UTC getters only. The one
 * intentional local-date API is `getTodayKey()` (the viewer's own "today").
 */

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const ZONELESS_TIMESTAMP_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?$/;
const MILLIS_PER_DAY = 86_400_000;

export type DateKey = string;

function isDateKey(value: unknown): value is DateKey {
  if (typeof value !== 'string' || !DATE_KEY_PATTERN.test(value)) return false;
  const date = parseDateKey(value);
  return date !== null;
}

/** Creates a UTC-midnight Date without Date.UTC's 0-99 year remapping. */
function utcDate(year: number, month: number, day: number): Date {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  date.setUTCHours(0, 0, 0, 0);
  return date;
}

function pad(value: number, length = 2): string {
  return String(value).padStart(length, '0');
}

/** Formats a UTC calendar date as `YYYY-MM-DD`. */
export function formatDateKey(year: number, month: number, day: number): DateKey {
  return `${pad(year, 4)}-${pad(month + 1)}-${pad(day)}`;
}

/** Parses a strict `YYYY-MM-DD` key to a UTC-midnight Date, or null. */
export function parseDateKey(value: unknown): Date | null {
  if (typeof value !== 'string' || !DATE_KEY_PATTERN.test(value)) return null;

  const [yearText, monthText, dayText] = value.split('-');
  const year = Number(yearText);
  const month = Number(monthText) - 1;
  const day = Number(dayText);

  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return null;
  }

  const date = utcDate(year, month, day);
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

/**
 * Converts an API date into a `YYYY-MM-DD` key, or null when unusable.
 * Date-only strings are used verbatim; timestamps use their UTC calendar date.
 */
export function toDateKey(value: unknown): DateKey | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? null
      : formatDateKey(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate());
  }

  if (typeof value !== 'string') return null;

  const trimmed = value.trim();
  if (DATE_KEY_PATTERN.test(trimmed)) {
    return isDateKey(trimmed) ? trimmed : null;
  }

  // A timestamp without an offset is ambiguous; read it as UTC, never local.
  const date = new Date(
    ZONELESS_TIMESTAMP_PATTERN.test(trimmed) ? `${trimmed}Z` : trimmed,
  );
  if (Number.isNaN(date.getTime())) return null;

  return formatDateKey(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

/** Adds whole days to a date key using UTC arithmetic; null for invalid keys. */
export function addDays(key: DateKey, days: number): DateKey | null {
  const date = parseDateKey(key);
  if (date === null || !Number.isFinite(days)) return null;

  const shifted = new Date(date.getTime() + Math.trunc(days) * MILLIS_PER_DAY);
  return formatDateKey(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate(),
  );
}

/**
 * Whole weeks covering a month, each week exactly seven `YYYY-MM-DD` keys.
 * Leading/trailing keys belong to neighbouring months; `month` is 0-based.
 */
export function getMonthGrid(year: number, month: number, weekStartsOn: number): DateKey[][] {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    month < 0 ||
    month > 11 ||
    !Number.isFinite(weekStartsOn)
  ) {
    return [];
  }

  const firstWeekday = utcDate(year, month, 1).getUTCDay();
  const startShift = -((firstWeekday - Math.trunc(weekStartsOn) % 7 + 7) % 7);
  const daysInMonth = utcDate(year, month + 1, 0).getUTCDate();
  const cells = Math.ceil((Math.abs(startShift) + daysInMonth) / 7) * 7;

  const cursor = utcDate(year, month, 1 + startShift);
  const weeks: DateKey[][] = [];
  for (let week = 0; week < cells / 7; week += 1) {
    const days: DateKey[] = [];
    for (let day = 0; day < 7; day += 1) {
      days.push(formatDateKey(cursor.getUTCFullYear(), cursor.getUTCMonth(), cursor.getUTCDate()));
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    weeks.push(days);
  }

  return weeks;
}

/** Localised long month label, computed from a UTC date. */
export function getMonthLabel(year: number, month: number, locale?: string): string {
  return new Intl.DateTimeFormat(locale, {
    month: 'long',
    timeZone: 'UTC',
  }).format(utcDate(year, month, 1));
}

/** Seven localised short weekday labels, starting on `weekStartsOn` (0=Sunday). */
export function getWeekdayLabels(weekStartsOn: number, locale?: string): string[] {
  const formatter = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const sunday = utcDate(2024, 0, 7);
  const offset = ((Math.trunc(weekStartsOn) % 7) + 7) % 7;

  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(sunday.getTime() + (offset + index) * MILLIS_PER_DAY);
    return formatter.format(day);
  });
}

/** The viewer's local calendar date; the only local-time helper by design. */
export function getTodayKey(): DateKey {
  const now = new Date();
  return formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());
}

/** ISO keys sort chronologically, so comparison is a string comparison. */
export function compareDateKeys(a: DateKey, b: DateKey): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function isBeforeDateKey(a: DateKey, b: DateKey): boolean {
  return compareDateKeys(a, b) < 0;
}

export function isAfterDateKey(a: DateKey, b: DateKey): boolean {
  return compareDateKeys(a, b) > 0;
}
