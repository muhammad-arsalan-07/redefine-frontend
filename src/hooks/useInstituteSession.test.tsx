import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SWRConfig } from 'swr';
import type { ReactNode } from 'react';
import { useInstituteSession } from './useInstituteSession';
import * as instituteApi from '@/lib/api/institute';
import { ApiError } from '@/lib/api/errors';

const wrapper = ({ children }: { children: ReactNode }) => (
  <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
    {children}
  </SWRConfig>
);

const institute = {
  id: 'ins-001',
  companyName: 'Example Institute',
  email: 'institute@example.com',
  status: 'approved' as const,
  mustChangePassword: false,
};

describe('useInstituteSession', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches the institute session on mount', async () => {
    vi.spyOn(instituteApi, 'me').mockResolvedValueOnce({ institute });

    const { result } = renderHook(() => useInstituteSession(), { wrapper });

    await waitFor(() => {
      expect(result.current.institute).toEqual(institute);
      expect(result.current.isUnauthorized).toBe(false);
    });
  });

  it('flags isUnauthorized when the session request returns 401', async () => {
    vi.spyOn(instituteApi, 'me').mockRejectedValueOnce(new ApiError('Unauthorized', 401));

    const { result } = renderHook(() => useInstituteSession(), { wrapper });

    await waitFor(() => {
      expect(result.current.isUnauthorized).toBe(true);
      expect(result.current.institute).toBeNull();
    });
  });

  it('logs out through the institute API and clears the cached session', async () => {
    vi.spyOn(instituteApi, 'me').mockResolvedValueOnce({ institute });
    vi.spyOn(instituteApi, 'logout').mockResolvedValueOnce({ loggedOut: true });

    const { result } = renderHook(() => useInstituteSession(), { wrapper });

    await waitFor(() => {
      expect(result.current.institute).toEqual(institute);
    });

    await result.current.logout();

    expect(instituteApi.logout).toHaveBeenCalled();
    expect(result.current.institute).toBeNull();
  });
});
