import type { PublicProgram } from '@/types/program';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PROGRAM_SPANS_FULL_DURATION, WEEK_STARTS_ON } from './config';
import { formatDateKey, getTodayKey } from './dates';
import {
  buildDayIndex,
  getNextProgramMonth,
  getProgramDateKeys,
  getProgramsForMonth,
  isPastDate,
} from './programs';

function program(overrides: Partial<PublicProgram> = {}): PublicProgram {
  return {
    id: 'p1',
    slug: 'program-one',
    title: 'Program One',
    description: 'A full description for the program.',
    shortDescription: 'A short description.',
    category: { id: 'c1', name: 'Open Enrollment', slug: 'open-enrollment' },
    location: { id: 'l1', name: 'Karachi', slug: 'karachi' },
    startDate: '2026-12-14T00:00:00.000Z',
    startTime: '09:00',
    totalDays: 1,
    totalSeats: 20,
    price: 1000,
    currency: 'PKR',
    imageUrl: null,
    ...overrides,
  };
}

afterEach(() => {
  vi.useRealTimers();
});

describe('configuration', () => {
  it('uses Monday and full-duration spans', () => {
    expect(WEEK_STARTS_ON).toBe(1);
    expect(PROGRAM_SPANS_FULL_DURATION).toBe(true);
  });
});

describe('getProgramDateKeys', () => {
  it('returns one UTC key for a single-day program', () => {
    expect(getProgramDateKeys(program())).toEqual(['2026-12-14']);
    expect(getProgramDateKeys(program({ startDate: '2026-12-14' }))).toEqual(['2026-12-14']);
  });

  it('spans totalDays consecutively, including across a month boundary', () => {
    expect(getProgramDateKeys(program({ startDate: '2026-12-30', totalDays: 3 }))).toEqual([
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
    ]);
    expect(getProgramDateKeys(program({ startDate: '2024-02-28', totalDays: 3 }))).toEqual([
      '2024-02-28',
      '2024-02-29',
      '2024-03-01',
    ]);
  });

  it('guards totalDays to the backend range', () => {
    expect(getProgramDateKeys(program({ totalDays: 0 }))).toHaveLength(1);
    expect(getProgramDateKeys(program({ totalDays: -5 }))).toHaveLength(1);
    expect(getProgramDateKeys(program({ totalDays: Number.NaN }))).toHaveLength(1);
    expect(getProgramDateKeys(program({ totalDays: 500 }))).toHaveLength(365);
  });

  it('ignores missing or invalid dates', () => {
    expect(getProgramDateKeys(program({ startDate: undefined }))).toEqual([]);
    expect(getProgramDateKeys(program({ startDate: 'not-a-date' }))).toEqual([]);
    expect(getProgramDateKeys(program({ startDate: '2026-02-30' }))).toEqual([]);
  });
});

describe('buildDayIndex', () => {
  it('sorts programs on a day by startTime then title', () => {
    const zebra = program({ id: 'z', title: 'Zebra Workshop', startTime: '14:00' });
    const beta = program({ id: 'b', title: 'Beta Workshop', startTime: '09:30' });
    const alpha = program({ id: 'a', title: 'Alpha Workshop', startTime: '09:30' });

    const index = buildDayIndex([zebra, beta, alpha]);

    expect(index.get('2026-12-14')?.map((item) => item.id)).toEqual(['a', 'b', 'z']);
  });

  it('indexes every spanned day and skips invalid programs', () => {
    const spanning = program({ id: 'span', startDate: '2026-12-30', totalDays: 3 });
    const index = buildDayIndex([
      spanning,
      program({ id: 'bad', startDate: 'invalid' }),
      program({ id: 'missing', startDate: undefined }),
    ]);

    expect([...index.keys()]).toEqual(['2026-12-30', '2026-12-31', '2027-01-01']);
    expect([...index.values()].flat().map((item) => item.id)).toEqual(['span', 'span', 'span']);
  });
});

describe('getProgramsForMonth', () => {
  it('filters an index by UTC month and deduplicates spanning programs', () => {
    const spanning = program({ id: 'span', startDate: '2026-12-30', totalDays: 3 });
    const december = program({ id: 'dec', startDate: '2026-12-01T00:00:00Z' });
    const january = program({ id: 'jan', startDate: '2027-01-15' });
    const index = buildDayIndex([spanning, december, january]);

    expect(getProgramsForMonth(index, 2026, 11).map((item) => item.id)).toEqual(['dec', 'span']);
    expect(getProgramsForMonth(index, 2027, 0).map((item) => item.id)).toEqual(['span', 'jan']);
    expect(getProgramsForMonth(index, 2026, 10)).toEqual([]);
  });

  it('also accepts a raw program list and rejects invalid months', () => {
    const programs = [program({ startDate: '2026-12-14' })];
    expect(getProgramsForMonth(programs, 2026, 11)).toHaveLength(1);
    expect(getProgramsForMonth(programs, 2026, 12)).toEqual([]);
  });
});

describe('getNextProgramMonth', () => {
  it('finds the first later month containing a program', () => {
    const programs = [
      program({ id: 'jan', startDate: '2026-01-10' }),
      program({ id: 'dec', startDate: '2026-12-14' }),
      program({ id: 'feb', startDate: '2027-02-01' }),
      program({ id: 'bad', startDate: 'invalid' }),
    ];

    expect(getNextProgramMonth(programs, 2025, 11)).toEqual({ year: 2026, month: 0 });
    expect(getNextProgramMonth(programs, 2026, 0)).toEqual({ year: 2026, month: 11 });
    expect(getNextProgramMonth(programs, 2026, 11)).toEqual({ year: 2027, month: 1 });
    expect(getNextProgramMonth(programs, 2027, 1)).toBeNull();
  });

  it('counts a program spanning into the following month', () => {
    const programs = [program({ startDate: '2026-12-31', totalDays: 2 })];
    expect(getNextProgramMonth(programs, 2026, 11)).toEqual({ year: 2027, month: 0 });
  });
});

describe('isPastDate', () => {
  it('compares against the viewer local today or an explicit key', () => {
    const instant = new Date('2026-12-14T23:30:00Z');
    vi.useFakeTimers();
    vi.setSystemTime(instant);
    const today = getTodayKey();

    expect(today).toBe(formatDateKey(instant.getFullYear(), instant.getMonth(), instant.getDate()));
    expect(isPastDate('2026-12-13')).toBe(true);
    expect(isPastDate(today)).toBe(false);
    expect(isPastDate('2027-01-01')).toBe(false);
    expect(isPastDate('2026-12-14', '2026-12-15')).toBe(true);
    expect(isPastDate('2026-12-15', '2026-12-15')).toBe(false);
  });
});
