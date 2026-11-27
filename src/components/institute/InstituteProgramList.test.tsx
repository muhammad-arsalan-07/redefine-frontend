import type { ReactNode } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SWRConfig } from 'swr';
import { InstituteProgramList } from './InstituteProgramList';
import { listInstitutePrograms } from '@/lib/api/institute';
import { ApiError } from '@/lib/api/errors';
import type { InstituteProgram, InstituteProgramListResponse } from '@/types/institute';

const mockReplace = vi.fn();
let mockQuery = '';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace, push: vi.fn(), refresh: vi.fn() }),
  usePathname: () => '/institute/programs',
  useSearchParams: () => new URLSearchParams(mockQuery),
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

function makeProgram(overrides: Partial<InstituteProgram> = {}): InstituteProgram {
  return {
    id: 'prog-001',
    title: 'Leadership Essentials',
    slug: 'leadership-essentials-abc123',
    category: { id: 'cat-open', name: 'Open Enrollment Programs' },
    description: 'A practical leadership program for emerging managers in growing teams.',
    shortDescription: 'A practical leadership program.',
    startDate: '2026-12-01T00:00:00.000Z',
    startTime: '09:30',
    location: { id: 'loc-lahore', name: 'Lahore' },
    totalSeats: 30,
    totalDays: 2,
    price: 15000,
    currency: 'PKR',
    source: 'institute',
    status: 'pending',
    isPublished: false,
    imageUrl: null,
    ...overrides,
  };
}

function response(
  data: InstituteProgram[],
  overrides: Partial<InstituteProgramListResponse['meta']> = {},
): InstituteProgramListResponse {
  return {
    data,
    meta: { page: 1, limit: 10, total: data.length, totalPages: 1, ...overrides },
  };
}

describe('InstituteProgramList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockQuery = '';
  });

  it('shows a loading state while programs are fetched', () => {
    mockedList.mockReturnValueOnce(new Promise(() => undefined));

    renderWithSwr(<InstituteProgramList />);

    expect(screen.getByRole('status', { name: 'Loading programs' })).toBeInTheDocument();
  });

  it('renders program fields, status badges and rejected review notes', async () => {
    mockedList.mockResolvedValueOnce(
      response([
        makeProgram(),
        makeProgram({
          id: 'prog-002',
          title: 'Advanced Negotiation',
          status: 'approved',
          isPublished: true,
        }),
        makeProgram({
          id: 'prog-003',
          title: 'Team Retreat',
          status: 'rejected',
          reviewNote: 'Add more detail about the venue.',
        }),
      ]),
    );

    renderWithSwr(<InstituteProgramList />);

    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'Leadership Essentials' })).toBeInTheDocument();
    });
    expect(screen.getByRole('columnheader', { name: 'Image' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Category' })).toBeInTheDocument();
    expect(document.querySelector('img[src="/images/programs/fallback.webp"]')).toBeInTheDocument();
    expect(screen.getAllByText('Open Enrollment Programs').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Lahore').length).toBeGreaterThan(0);
    expect(screen.getAllByText('30').length).toBeGreaterThan(0);
    expect(screen.getAllByText('PKR 15000').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Pending').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Approved').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Rejected').length).toBeGreaterThan(0);
    expect(screen.getByText('Add more detail about the venue.')).toBeInTheDocument();
  });

  it('passes status and title filters to the API and writes changes to the URL', async () => {
    mockQuery = '?status=rejected&search=retreat';
    mockedList.mockResolvedValueOnce(response([]));

    renderWithSwr(<InstituteProgramList />);

    await waitFor(() => {
      expect(mockedList).toHaveBeenCalledWith({
        page: 1,
        limit: 10,
        search: 'retreat',
        status: 'rejected',
      });
    });

    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'pending' } });
    expect(mockReplace).toHaveBeenCalledWith('/institute/programs?status=pending&search=retreat', {
      scroll: false,
    });

    fireEvent.change(screen.getByLabelText('Search by title'), { target: { value: '' } });
    expect(mockReplace).toHaveBeenCalledWith('/institute/programs?status=rejected', {
      scroll: false,
    });
  });

  it('shows an empty state when there are no programs', async () => {
    mockedList.mockResolvedValueOnce(response([]));

    renderWithSwr(<InstituteProgramList />);

    await waitFor(() => {
      expect(screen.getByText('No programs yet')).toBeInTheDocument();
    });
    expect(screen.getByText('Create your first program to get started.')).toBeInTheDocument();
  });

  it('shows an error with a retry action', async () => {
    mockedList.mockRejectedValueOnce(new ApiError('Server unavailable', 500));

    renderWithSwr(<InstituteProgramList />);

    await waitFor(() => {
      expect(screen.getByText('Unable to load programs')).toBeInTheDocument();
    });
    expect(screen.getByText('Server unavailable')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('redirects to the institute login page on a 401', async () => {
    mockedList.mockRejectedValueOnce(new ApiError('Unauthorized', 401));

    renderWithSwr(<InstituteProgramList />);

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/institute/login');
    });
    expect(screen.queryByText('My Programs')).not.toBeInTheDocument();
  });
});
