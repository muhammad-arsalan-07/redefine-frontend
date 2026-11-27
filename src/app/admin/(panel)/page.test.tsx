import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import useSWR from 'swr';
import AdminDashboardPage from './page';

vi.mock('swr', () => ({
  default: vi.fn(),
}));

const emptyStats = {
  trainerApplications: { total: 1, pending: 1, contacted: 0, approved: 0, rejected: 0 },
  instituteApplications: { total: 1, pending: 1, contacted: 0, approved: 0, rejected: 0 },
  contactMessages: { total: 1, new: 1, handled: 0 },
  programs: { total: 4, pending: 3, approved: 1, rejected: 0 },
  recent: {
    trainerApplications: [],
    instituteApplications: [],
    contactMessages: [],
  },
};

describe('AdminDashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('uses Institute Applications labels for the card, recents and empty state', () => {
    vi.mocked(useSWR).mockReturnValue({
      data: emptyStats,
      error: undefined,
      isLoading: false,
      mutate: vi.fn(),
    } as never);

    render(<AdminDashboardPage />);

    expect(screen.getByRole('heading', { name: 'Institute Applications' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Recent Institute Applications' })).toBeInTheDocument();
    expect(screen.getByText('No institute applications received yet.')).toBeInTheDocument();
    expect(screen.queryByText(/Business/)).not.toBeInTheDocument();
  });

  it('links the pending programs card to the pending program filter', () => {
    vi.mocked(useSWR).mockReturnValue({
      data: emptyStats,
      error: undefined,
      isLoading: false,
      mutate: vi.fn(),
    } as never);

    render(<AdminDashboardPage />);

    expect(screen.getByRole('heading', { name: 'Pending programs' })).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('awaiting review')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View pending programs' })).toHaveAttribute(
      'href',
      '/admin/programs?status=pending',
    );
  });
});
