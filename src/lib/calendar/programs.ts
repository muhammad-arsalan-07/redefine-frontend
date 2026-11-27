/**
 * Pure mapping from loaded public programs to calendar date keys.
 *
 * The backend alone decides visibility; this module only indexes programs it
 * is given. Programs without a usable startDate are ignored. A valid
 * totalDays N spans N consecutive UTC days from startDate, capped at the
 * backend's 1-365 range.
 */

import type { PublicProgram } from '@/types/program';
import { PROGRAM_SPANS_FULL_DURATION } from './config';
import {
  addDays,
  compareDateKeys,
  formatDateKey,
  getTodayKey,
  toDateKey,
  type DateKey,
} from './dates';

export type ProgramDayIndex = Map<DateKey, PublicProgram[]>;

export interface ProgramMonth {
  year: number;
  month: number;
}

const MIN_TOTAL_DAYS = 1;
const MAX_TOTAL_DAYS = 365;

function durationDays(program: PublicProgram): number {
  const value = program.totalDays;
  if (typeof value !== 'number' || !Number.isFinite(value)) return MIN_TOTAL_DAYS;
  return Math.min(MAX_TOTAL_DAYS, Math.max(MIN_TOTAL_DAYS, Math.trunc(value)));
}

/** Keys occupied by a program; empty when its startDate is missing/invalid. */
export function getProgramDateKeys(program: PublicProgram): DateKey[] {
  const first = toDateKey(program.startDate);
  if (first === null) return [];

  const days = durationDays(program);
  if (!PROGRAM_SPANS_FULL_DURATION || days === MIN_TOTAL_DAYS) return [first];

  const keys: DateKey[] = [];
  for (let offset = 0; offset < days; offset += 1) {
    const key = addDays(first, offset);
    if (key !== null) keys.push(key);
  }
  return keys;
}

/** Map of date key to programs on that day, sorted by startTime then title. */
export function buildDayIndex(programs: readonly PublicProgram[] | null | undefined): ProgramDayIndex {
  const index: ProgramDayIndex = new Map();

  for (const program of programs ?? []) {
    for (const key of getProgramDateKeys(program)) {
      const day = index.get(key);
      if (day) day.push(program);
      else index.set(key, [program]);
    }
  }

  for (const day of index.values()) {
    day.sort(
      (a, b) =>
        (a.startTime ?? '').localeCompare(b.startTime ?? '') ||
        a.title.localeCompare(b.title),
    );
  }

  return index;
}

/**
 * Unique programs occupying the given 0-based month, in start-date order.
 * Accepts a prebuilt day index or a program list; both are in-memory only.
 */
export function getProgramsForMonth(
  source: ProgramDayIndex | readonly PublicProgram[],
  year: number,
  month: number,
): PublicProgram[] {
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 0 || month > 11) {
    return [];
  }

  const prefix = formatDateKey(year, month, 1).slice(0, 7);
  const index = source instanceof Map ? source : buildDayIndex(source);
  const programs = new Set<PublicProgram>();

  for (const [key, dayPrograms] of index) {
    if (!key.startsWith(prefix)) continue;
    for (const program of dayPrograms) programs.add(program);
  }

  return [...programs].sort(
    (a, b) =>
      compareDateKeys(toDateKey(a.startDate) ?? '', toDateKey(b.startDate) ?? '') ||
      (a.startTime ?? '').localeCompare(b.startTime ?? '') ||
      a.title.localeCompare(b.title),
  );
}

/** First month after the given one that contains a program, or null. */
export function getNextProgramMonth(
  programs: readonly PublicProgram[],
  fromYear: number,
  fromMonth: number,
): ProgramMonth | null {
  const from = fromYear * 12 + fromMonth;
  let next: ProgramMonth | null = null;
  let nextIndex = Number.POSITIVE_INFINITY;

  for (const program of programs) {
    for (const key of getProgramDateKeys(program)) {
      const year = Number(key.slice(0, 4));
      const month = Number(key.slice(5, 7)) - 1;
      const position = year * 12 + month;
      if (position <= from || position >= nextIndex) continue;
      next = { year, month };
      nextIndex = position;
    }
  }

  return next;
}

/** True when a date key precedes the viewer's local today (or an explicit key). */
export function isPastDate(dateKey: DateKey, todayKey: DateKey = getTodayKey()): boolean {
  return compareDateKeys(dateKey, todayKey) < 0;
}
