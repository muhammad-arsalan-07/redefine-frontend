import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import InstituteDashboardPage from './page';
import * as instituteSessionHook from '@/hooks/useInstituteSession';
import type { InstituteUser } from '@/types/institute';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn(), refresh: vi.fn() }),
}));

vi.mock('@/lib/api/institute', () => ({
  me: vi.fn(),
  logout: vi.fn(),
  listInstitutePrograms: vi.fn(async (query: { status?: string }) => ({
    data: [],
    meta: {
      page: 1,
      limit: 1,
      total: query.status === 'pending' ? 2 : query.status === 'approved' ? 3 : 1,
      totalPages: 1,
    },
  })),
}));

const institute: InstituteUser = {
  id: 'ins-001',
  companyName: 'Example Institute',
  email: 'institute@example.com',
  status: 'approved',
  mustChangePassword: false,
};

describe('InstituteDashboardPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(instituteSessionHook, 'useInstituteSession').mockReturnValue({
      institute,
      error: undefined,
      isLoading: false,
      isValidating: false,
      isUnauthorized: false,
      mutate: vi.fn(),
      logout: vi.fn(),
    });
  });

  it('shows a welcome message and the institute name', () => {
    render(<InstituteDashboardPage />);

    expect(
      screen.getByRole('heading', { name: 'Welcome, Example Institute' }),
    ).toBeInTheDocument();
  });

  it('shows account details, approval status and program counts', async () => {
    render(<InstituteDashboardPage />);

    expect(screen.getByRole('heading', { name: 'Institute details' })).toBeInTheDocument();
    expect(screen.getAllByText('Approved').length).toBeGreaterThan(0);
    expect(screen.getByText('institute@example.com')).toBeInTheDocument();
    expect(screen.getByText('ins-001')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('link', { name: /view all programs/i })).toBeInTheDocument();
    });
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });
});
