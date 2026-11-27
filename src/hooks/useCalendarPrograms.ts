'use client';

/**
 * Calendar data adapter: wraps the existing public programs hook so there is
 * one shared SWR cache entry and no network request when the month changes.
 * Month filtering stays a pure in-memory operation (see lib/calendar/programs).
 */

import { useMemo } from 'react';
import { buildDayIndex, type ProgramDayIndex } from '@/lib/calendar/programs';
import type { PublicProgram } from '@/types/program';
import { usePublicPrograms } from './usePublicPrograms';

export interface UseCalendarProgramsResult {
  dayIndex: ProgramDayIndex;
  programs: PublicProgram[];
  isLoading: boolean;
  error: Error | undefined;
  retry: () => void;
}

export function useCalendarPrograms(): UseCalendarProgramsResult {
  const { programs, isLoading, error, retry } = usePublicPrograms();
  const dayIndex = useMemo(() => buildDayIndex(programs), [programs]);

  return { dayIndex, programs, isLoading, error, retry };
}
