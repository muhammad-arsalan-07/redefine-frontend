'use client';

import { useCallback } from 'react';
import useSWR from 'swr';
import { fetchPublicProgramFilterOptions, fetchPublicPrograms } from '@/lib/api/public';
import type { PublicProgram, PublicProgramFilterOptions } from '@/types/program';

const PUBLIC_PROGRAMS_KEY = 'public-programs';
const PUBLIC_PROGRAM_FILTER_OPTIONS_KEY = 'public-program-filter-options';

const EMPTY_PROGRAMS: PublicProgram[] = [];
const EMPTY_FILTER_OPTIONS: PublicProgramFilterOptions = { categories: [], locations: [] };

export interface UsePublicProgramsResult {
  programs: PublicProgram[];
  filterOptions: PublicProgramFilterOptions;
  isLoading: boolean;
  error: Error | undefined;
  retry: () => void;
}

export function usePublicPrograms(): UsePublicProgramsResult {
  const programsQuery = useSWR<PublicProgram[]>(PUBLIC_PROGRAMS_KEY, fetchPublicPrograms, {
    revalidateIfStale: false,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    shouldRetryOnError: false,
  });

  const filterOptionsQuery = useSWR<PublicProgramFilterOptions>(
    PUBLIC_PROGRAM_FILTER_OPTIONS_KEY,
    fetchPublicProgramFilterOptions,
    {
      revalidateIfStale: false,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    },
  );

  const retry = useCallback(() => {
    void programsQuery.mutate();
    void filterOptionsQuery.mutate();
  }, [filterOptionsQuery, programsQuery]);

  const error = programsQuery.error instanceof Error ? programsQuery.error : undefined;

  return {
    programs: programsQuery.data ?? EMPTY_PROGRAMS,
    filterOptions: filterOptionsQuery.data ?? EMPTY_FILTER_OPTIONS,
    isLoading: programsQuery.isLoading || filterOptionsQuery.isLoading,
    error,
    retry,
  };
}
