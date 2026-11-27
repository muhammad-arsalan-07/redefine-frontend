import type { ReactNode } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { SWRConfig } from 'swr';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchPublicPrograms } from '@/lib/api/public';
import { StatsBar } from './StatsBar';

vi.mock('@/lib/api/public', () => ({
  fetchPublicPrograms: vi.fn(),
}));

const fetchMock = vi.mocked(fetchPublicPrograms);

function wrapper({ children }: { children: ReactNode }) {
  return <SWRConfig value={{ provider: () => new Map() }}>{children}</SWRConfig>;
}

describe('StatsBar', () => {
  beforeEach(() => {
    fetchMock.mockReset();
  });

  it('shows live program count without plus and keeps other stats', async () => {
    fetchMock.mockResolvedValueOnce([
      {
        id: 'p1',
        slug: 'a',
        title: 'A',
        description: 'd',
        shortDescription: 's',
        category: { id: 'c1', name: 'C', slug: 'c' },
        location: { id: 'l1', name: 'L', slug: 'l' },
        imageUrl: null,
      },
      {
        id: 'p2',
        slug: 'b',
        title: 'B',
        description: 'd',
        shortDescription: 's',
        category: { id: 'c1', name: 'C', slug: 'c' },
        location: { id: 'l1', name: 'L', slug: 'l' },
        imageUrl: null,
      },
    ] as never);

    render(<StatsBar />, { wrapper });

    expect(await screen.findByText('2 Programs')).toBeInTheDocument();
    expect(screen.queryByText('2+ Programs')).not.toBeInTheDocument();
    expect(screen.getByText('9+ Experts')).toBeInTheDocument();
    expect(screen.getByText('5+ Cities')).toBeInTheDocument();
  });

  it('hides program count when API fails or count is zero', async () => {
    fetchMock.mockRejectedValueOnce(new Error('offline'));
    render(<StatsBar />, { wrapper });

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(screen.queryByText(/Programs$/)).not.toBeInTheDocument();
    expect(screen.getByText('9+ Experts')).toBeInTheDocument();

    fetchMock.mockResolvedValueOnce([] as never);
    render(<StatsBar />, { wrapper: ({ children }) => <SWRConfig value={{ provider: () => new Map() }}>{children}</SWRConfig> });
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(screen.queryByText('0 Programs')).not.toBeInTheDocument();
  });
});
