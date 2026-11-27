'use client';

import useSWR from 'swr';
import { logout as apiLogout, me } from '@/lib/api/admin';
import type { ApiError } from '@/lib/api/errors';
import type { AdminUser } from '@/types/admin';

export const ADMIN_SESSION_KEY = '/auth/me';

export function useAdminSession() {
  const { data, error, isLoading, isValidating, mutate } = useSWR<{ admin: AdminUser }, ApiError>(
    ADMIN_SESSION_KEY,
    () => me(),
    {
      revalidateOnFocus: true,
      shouldRetryOnError: false,
    },
  );

  const admin = data?.admin ?? null;
  const isUnauthorized = error?.status === 401;

  const logout = async () => {
    try {
      await apiLogout();
    } finally {
      await mutate(undefined, { revalidate: false });
    }
  };

  return {
    admin,
    error,
    isLoading,
    isValidating,
    isUnauthorized,
    mutate,
    logout,
  };
}
