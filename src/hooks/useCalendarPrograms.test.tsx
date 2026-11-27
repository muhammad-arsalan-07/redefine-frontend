import type { ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { SWRConfig } from 'swr';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchPublicProgramFilterOptions, fetchPublicPrograms } from '@/lib/api/public';
import { getProgramsForMonth } from '@/lib/calendar/programs';
import type { PublicProgram } from '@/types/program';
import { useCalendarPrograms } from './useCalendarPrograms';

vi.mock('@/lib/api/public', () => ({
  fetchPublicPrograms: vi.fn(),
  fetchPublicProgramFilterOptions: vi.fn(),
}));

const programsMock = vi.mocked(fetchPublicPrograms);
const optionsMock = vi.mocked(fetchPublicProgramFilterOptions);

function program(id: string, startDate: string): PublicProgram {
  return {
    id,
    slug: id,
    title: id,
    description: 'A full description for the program.',
    shortDescription: 'A short description.',
    category: { id: 'c1', name: 'Open Enrollment', slug: 'open-enrollment' },
    location: { id: 'l1', name: 'Karachi', slug: 'karachi' },
    startDate,
    startTime: '09:00',
    totalDays: 1,
    imageUrl: null,
  };
}

function createWrapper() {
  const cache = new Map();
  return function wrapper({ children }: { children: ReactNode }) {
    return <SWRConfig value={{ provider: () => cache }}>{children}</SWRConfig>;
  };
}

describe('useCalendarPrograms', () => {
  beforeEach(() => {
    programsMock.mockReset();
    optionsMock.mockReset();
    programsMock.mockResolvedValue([
      program('dec', '2026-12-14T00:00:00.000Z'),
      program('jan', '2027-01-15T00:00:00.000Z'),
    ]);
    optionsMock.mockResolvedValue({ categories: [], locations: [] });
  });

  it('returns the shared programs plus a day index', async () => {
    const { result } = renderHook(() => useCalendarPrograms(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.programs.map((item) => item.id)).toEqual(['dec', 'jan']);
    expect(result.current.dayIndex.get('2026-12-14')?.[0].id).toBe('dec');
    expect(result.current.dayIndex.get('2027-01-15')?.[0].id).toBe('jan');
    expect(result.current.error).toBeUndefined();
  });

  it('exposes the loading state', () => {
    programsMock.mockReturnValueOnce(new Promise(() => {}));
    const { result } = renderHook(() => useCalendarPrograms(), { wrapper: createWrapper() });

    expect(result.current.isLoading).toBe(true);
    expect(result.current.programs).toEqual([]);
    expect(result.current.dayIndex.size).toBe(0);
  });

  it('exposes errors and can retry through the shared hook', async () => {
    programsMock.mockRejectedValueOnce(new Error('offline'));
    const { result } = renderHook(() => useCalendarPrograms(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.error?.message).toBe('offline');

    result.current.retry();
    await waitFor(() => expect(result.current.programs).toHaveLength(2));
    expect(result.current.error).toBeUndefined();
  });

  it('does not request again when different months are read in memory', async () => {
    const { result, rerender } = renderHook(() => useCalendarPrograms(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(programsMock).toHaveBeenCalledTimes(1);
    expect(optionsMock).toHaveBeenCalledTimes(1);

    expect(getProgramsForMonth(result.current.dayIndex, 2026, 11)).toHaveLength(1);
    expect(getProgramsForMonth(result.current.dayIndex, 2027, 0)).toHaveLength(1);
    rerender();
    expect(getProgramsForMonth(result.current.dayIndex, 2026, 10)).toEqual([]);

    expect(programsMock).toHaveBeenCalledTimes(1);
    expect(optionsMock).toHaveBeenCalledTimes(1);
  });
});
