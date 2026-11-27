import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import useSWR from 'swr';
import { ApiError } from '@/lib/api/errors';
import type { AdminProgram } from '@/types/admin';
import { AdminProgramsList } from './AdminProgramsList';

const { replaceMock } = vi.hoisted(() => ({ replaceMock: vi.fn() }));
let mockQuery = '';

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/programs',
  useRouter: () => ({ replace: replaceMock }),
  useSearchParams: () => new URLSearchParams(mockQuery),
}));

vi.mock('swr', () => ({
  default: vi.fn(),
}));

const mockedUseSWR = vi.mocked(useSWR);

const categories = [
  { id: 'cat-open', name: 'Open Enrollment Programs' },
  { id: 'cat-coaching', name: 'Professional Coaching' },
];

function makeProgram(overrides: Partial<AdminProgram> = {}): AdminProgram {
  return {
    id: 'prog-1',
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
    institute: 'inst-1',
    instituteCompanyName: 'Alpha Institute',
    status: 'pending',
    isPublished: false,
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '2026-11-02T10:00:00.000Z',
    imageUrl: null,
    ...overrides,
  };
}

function setSWR(
  data: unknown,
  overrides: { error?: unknown; isLoading?: boolean } = {},
) {
  mockedUseSWR.mockImplementation((key: unknown) => {
    if (key === 'admin-categories') {
      return { data: categories, error: undefined, isLoading: false, mutate: vi.fn() } as never;
    }
    return {
      data,
      error: overrides.error,
      isLoading: overrides.isLoading ?? false,
      mutate: vi.fn(),
    } as never;
  });
}

function response(programs: AdminProgram[], total = programs.length) {
  return {
    data: programs,
    meta: { page: 1, limit: 10, total, totalPages: Math.max(1, Math.ceil(total / 10)) },
  };
}

describe('AdminProgramsList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockQuery = '';
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders loading and error states', () => {
    setSWR(undefined, { isLoading: true });
    const { rerender } = render(<AdminProgramsList />);
    expect(screen.getByRole('status', { name: 'Loading programs' })).toBeInTheDocument();

    setSWR(undefined, { error: new Error('Request failed') });
    rerender(<AdminProgramsList />);
    expect(screen.getByText('Unable to load programs')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('renders required columns, source names, badges and plain-text titles', () => {
    const unsafeTitle = '<img src=x onerror="alert(1)">';
    setSWR(
      response([
        makeProgram({ title: unsafeTitle }),
        makeProgram({
          id: 'prog-2',
          title: 'Corporate Strategy',
          source: 'admin',
          institute: null,
          instituteCompanyName: undefined,
          status: 'approved',
          isPublished: true,
        }),
      ]),
    );
    const { container } = render(<AdminProgramsList />);

    expect(screen.getByRole('columnheader', { name: 'Image' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Title' })).toBeInTheDocument();
    expect(document.querySelector('img[src="/images/programs/fallback.webp"]')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Source' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Category' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Date' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Status' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Published' })).toBeInTheDocument();
    expect(screen.getByText('Alpha Institute')).toBeInTheDocument();
    expect(screen.getAllByText('Admin').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Open Enrollment Programs').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Pending').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Approved').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Published').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Unpublished').length).toBeGreaterThan(0);
    expect(screen.getByText(unsafeTitle)).toBeInTheDocument();
    expect(container.querySelector('img[src="x"]')).toBeNull();
  });

  it('offers tabs for all, pending, institute-created and admin-created programs', () => {
    setSWR(response([]));
    render(<AdminProgramsList />);

    expect(screen.getByRole('tab', { name: 'All' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(screen.getByRole('tab', { name: 'Pending review' }));
    expect(replaceMock).toHaveBeenCalledWith('/admin/programs?status=pending', { scroll: false });
    fireEvent.click(screen.getByRole('tab', { name: 'Institute-created' }));
    expect(replaceMock).toHaveBeenCalledWith('/admin/programs?source=institute', { scroll: false });
    fireEvent.click(screen.getByRole('tab', { name: 'Admin-created' }));
    expect(replaceMock).toHaveBeenCalledWith('/admin/programs?source=admin', { scroll: false });
    fireEvent.click(screen.getByRole('tab', { name: 'All' }));
    expect(replaceMock).toHaveBeenCalledWith('/admin/programs', { scroll: false });
  });

  it('marks the pending tab active when the dashboard deep link is used', () => {
    mockQuery = '?status=pending';
    setSWR(response([]));
    render(<AdminProgramsList />);

    expect(screen.getByRole('tab', { name: 'Pending review' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('passes filters through the URL and fetches the parsed API query', () => {
    mockQuery = '?status=pending&source=institute&category=cat-open&search=retreat&limit=25';
    setSWR(response([]));
    render(<AdminProgramsList />);

    expect(mockedUseSWR).toHaveBeenCalledWith(
      ['admin-programs', 'status=pending&source=institute&category=cat-open&search=retreat&limit=25'],
      expect.any(Function),
      expect.objectContaining({ keepPreviousData: true, shouldRetryOnError: false }),
    );
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search by title' }), {
      target: { value: 'leadership' },
    });
    expect(replaceMock).toHaveBeenCalledWith(
      '/admin/programs?status=pending&source=institute&category=cat-open&search=leadership&limit=25',
      { scroll: false },
    );

    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'approved' } });
    expect(replaceMock).toHaveBeenCalledWith(
      '/admin/programs?status=approved&source=institute&category=cat-open&search=retreat&limit=25',
      { scroll: false },
    );

    fireEvent.change(screen.getByLabelText('Source'), { target: { value: 'admin' } });
    expect(replaceMock).toHaveBeenCalledWith(
      '/admin/programs?status=pending&source=admin&category=cat-open&search=retreat&limit=25',
      { scroll: false },
    );

    fireEvent.change(screen.getByLabelText('Category'), {
      target: { value: 'cat-coaching' },
    });
    expect(replaceMock).toHaveBeenCalledWith(
      '/admin/programs?status=pending&source=institute&category=cat-coaching&search=retreat&limit=25',
      { scroll: false },
    );
  });

  it('renders pagination, an empty state and redirects on 401', () => {
    setSWR(response([makeProgram()], 25));
    const pagination = render(<AdminProgramsList />);
    expect(screen.getByRole('button', { name: 'Next page' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(replaceMock).toHaveBeenCalledWith('/admin/programs?page=2', { scroll: false });
    pagination.unmount();

    setSWR(response([]));
    const empty = render(<AdminProgramsList />);
    expect(screen.getByText('No programs yet')).toBeInTheDocument();
    expect(screen.getByText('Showing 0 programs')).toBeInTheDocument();
    empty.unmount();

    setSWR(undefined, { error: new ApiError('Unauthorized', 401) });
    render(<AdminProgramsList />);
    expect(replaceMock).toHaveBeenCalledWith('/admin/login');
    expect(screen.queryByRole('heading', { name: 'Programs' })).not.toBeInTheDocument();
  });
});
