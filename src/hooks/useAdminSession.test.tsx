import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SWRConfig } from 'swr';
import type { ReactNode } from 'react';
import { useAdminSession } from './useAdminSession';
import * as adminApi from '@/lib/api/admin';
import { ApiError } from '@/lib/api/errors';

const wrapper = ({ children }: { children: ReactNode }) => (
  <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
    {children}
  </SWRConfig>
);

describe('useAdminSession', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches admin session on mount', async () => {
    const mockAdmin = {
      id: 'adm-001',
      name: 'Mehnaz Majeed',
      email: 'admin@redefine.example',
    };
    vi.spyOn(adminApi, 'me').mockResolvedValueOnce({ admin: mockAdmin });

    const { result } = renderHook(() => useAdminSession(), { wrapper });

    await waitFor(() => {
      expect(result.current.admin).toEqual(mockAdmin);
      expect(result.current.isUnauthorized).toBe(false);
    });
  });

  it('flags isUnauthorized as true when receiving 401 error', async () => {
    vi.spyOn(adminApi, 'me').mockRejectedValueOnce(new ApiError('Unauthorized', 401));

    const { result } = renderHook(() => useAdminSession(), { wrapper });

    await waitFor(() => {
      expect(result.current.isUnauthorized).toBe(true);
      expect(result.current.admin).toBeNull();
    });
  });

  it('logout helper calls API and clears cache', async () => {
    const mockAdmin = {
      id: 'adm-001',
      name: 'Mehnaz Majeed',
      email: 'admin@redefine.example',
    };
    vi.spyOn(adminApi, 'me').mockResolvedValueOnce({ admin: mockAdmin });
    vi.spyOn(adminApi, 'logout').mockResolvedValueOnce({ loggedOut: true });

    const { result } = renderHook(() => useAdminSession(), { wrapper });

    await waitFor(() => {
      expect(result.current.admin).toEqual(mockAdmin);
    });

    await result.current.logout();

    expect(adminApi.logout).toHaveBeenCalled();
    expect(result.current.admin).toBeNull();
  });
});
