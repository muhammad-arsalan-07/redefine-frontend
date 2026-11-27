import type { ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { SWRConfig } from 'swr';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchPublicProgramFilterOptions, fetchPublicPrograms } from '@/lib/api/public';
import { usePublicPrograms } from './usePublicPrograms';

vi.mock('@/lib/api/public', () => ({
  fetchPublicPrograms: vi.fn(),
  fetchPublicProgramFilterOptions: vi.fn(),
}));

const programsMock = vi.mocked(fetchPublicPrograms);
const optionsMock = vi.mocked(fetchPublicProgramFilterOptions);

function wrapper({ children }: { children: ReactNode }) {
  return <SWRConfig value={{ provider: () => new Map() }}>{children}</SWRConfig>;
}

describe('usePublicPrograms', () => {
  beforeEach(() => {
    programsMock.mockReset();
    optionsMock.mockReset();
  });

  it('loads programs and filter options', async () => {
    programsMock.mockResolvedValueOnce([
      {
        id: 'p1',
        slug: 'leadership-lab',
        title: 'Leadership Lab',
        description: 'desc',
        shortDescription: 'short',
        category: { id: 'c1', name: 'Open Enrollment', slug: 'open-enrollment' },
        location: { id: 'l1', name: 'Karachi', slug: 'karachi' },
        imageUrl: null,
      },
    ]);
    optionsMock.mockResolvedValueOnce({
      categories: [{ id: 'c1', name: 'Open Enrollment', slug: 'open-enrollment' }],
      locations: [{ id: 'l1', name: 'Karachi', slug: 'karachi' }],
    });

    const { result } = renderHook(() => usePublicPrograms(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.programs).toHaveLength(1);
    expect(result.current.filterOptions.categories).toHaveLength(1);
    expect(result.current.error).toBeUndefined();
  });

  it('exposes error when programs request fails', async () => {
    programsMock.mockRejectedValueOnce(new Error('offline'));
    optionsMock.mockResolvedValueOnce({ categories: [], locations: [] });

    const { result } = renderHook(() => usePublicPrograms(), { wrapper });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.error).toBeInstanceOf(Error);
  });
});
