import type { ReactNode } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SWRConfig } from 'swr';
import { listInstitutePrograms } from '@/lib/api/institute';
import { ApiError } from '@/lib/api/errors';
import { InstituteProgramStats } from './InstituteProgramStats';

const mockReplace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
}));

vi.mock('@/lib/api/institute', () => ({
  listInstitutePrograms: vi.fn(),
}));

const mockedList = vi.mocked(listInstitutePrograms);

function renderWithSwr(ui: ReactNode) {
  return render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>{ui}</SWRConfig>,
  );
}

function countResponse(total: number) {
  return {
    data: [],
    meta: { page: 1, limit: 1, total, totalPages: 1 },
  };
}

describe('InstituteProgramStats', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedList.mockImplementation(async (query) => {
      const totals: Record<string, number> = { pending: 2, approved: 3, rejected: 1 };
      return countResponse(totals[query.status ?? ''] ?? 0);
    });
  });

  it('shows program totals broken down by review status', async () => {
    renderWithSwr(<InstituteProgramStats />);

    await waitFor(() => {
      expect(screen.getByRole('link', { name: /view all programs/i })).toBeInTheDocument();
    });
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(mockedList).toHaveBeenCalledTimes(3);
  });

  it('redirects to the institute login page on a 401', async () => {
    mockedList.mockRejectedValue(new ApiError('Unauthorized', 401));

    renderWithSwr(<InstituteProgramStats />);

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/institute/login');
    });
    expect(screen.queryByRole('link', { name: /view all programs/i })).not.toBeInTheDocument();
  });
});
