'use client';

import useSWR from 'swr';
import { logout as apiLogout, me } from '@/lib/api/institute';
import type { ApiError } from '@/lib/api/errors';
import type { InstituteUser } from '@/types/institute';

export const INSTITUTE_SESSION_KEY = '/institute/auth/me';

export function useInstituteSession() {
  const { data, error, isLoading, isValidating, mutate } = useSWR<
    { institute: InstituteUser },
    ApiError
  >(
    INSTITUTE_SESSION_KEY,
    () => me(),
    {
      revalidateOnFocus: true,
      shouldRetryOnError: false,
    },
  );

  const institute = data?.institute ?? null;
  const isUnauthorized = error?.status === 401;

  const logout = async () => {
    try {
      await apiLogout();
    } finally {
      await mutate(undefined, { revalidate: false });
    }
  };

  return {
    institute,
    error,
    isLoading,
    isValidating,
    isUnauthorized,
    mutate,
    logout,
  };
}
