import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import useSWR from 'swr';
import { AdminApplicationsList } from './AdminApplicationsList';

const { replaceMock, mutateMock } = vi.hoisted(() => ({
  replaceMock: vi.fn(),
  mutateMock: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/trainers',
  useRouter: () => ({ replace: replaceMock }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('swr', () => ({
  default: vi.fn(),
}));

const mockedUseSWR = vi.mocked(useSWR);

describe('AdminApplicationsList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders loading and error states', () => {
    mockedUseSWR.mockReturnValue({
      data: undefined,
      error: undefined,
      isLoading: true,
      mutate: mutateMock,
    } as never);
    const { rerender } = render(<AdminApplicationsList resource="trainers" />);
    expect(screen.getByRole('status', { name: 'Loading submissions' })).toBeInTheDocument();

    mockedUseSWR.mockReturnValue({
      data: undefined,
      error: new Error('Request failed'),
      isLoading: false,
      mutate: mutateMock,
    } as never);
    rerender(<AdminApplicationsList resource="trainers" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Unable to load submissions');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('updates the URL for status filters and pagination while rendering table data', () => {
    mockedUseSWR.mockReturnValue({
      data: {
        data: [
          {
            id: 'trainer-1',
            registrationType: 'individual',
            displayName: 'Taylor Applicant',
            fullName: 'Taylor Applicant',
            email: 'taylor@example.com',
            phone: '+92 300 0000000',
            city: 'Karachi',
            expertise: 'Leadership development',
            yearsOfExperience: 5,
            status: 'pending',
            createdAt: '2026-11-12T10:00:00.000Z',
          },
        ],
        meta: { page: 1, limit: 10, total: 11, totalPages: 2 },
      },
      error: undefined,
      isLoading: false,
      mutate: mutateMock,
    } as never);
    render(<AdminApplicationsList resource="trainers" />);

    expect(screen.getByText('Taylor Applicant')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Status'), {
      target: { value: 'approved' },
    });
    expect(replaceMock).toHaveBeenCalledWith('/admin/trainers?status=approved', {
      scroll: false,
    });

    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(replaceMock).toHaveBeenCalledWith('/admin/trainers?page=2', {
      scroll: false,
    });
  });

  it('renders individual and institute rows with type badges, display names, city and size', () => {
    mockedUseSWR.mockReturnValue({
      data: {
        data: [
          {
            id: 'trainer-1',
            registrationType: 'individual',
            displayName: 'Taylor Applicant',
            fullName: 'Taylor Applicant',
            email: 'taylor@example.com',
            phone: '+92 300 0000000',
            city: 'Karachi',
            status: 'pending',
            createdAt: '2026-11-12T10:00:00.000Z',
          },
          {
            id: 'trainer-2',
            registrationType: 'institute',
            displayName: 'Alpha Institute',
            organizationName: 'Alpha Institute',
            email: 'alpha@example.com',
            phone: '+92 21 00000000',
            city: 'Lahore',
            organizationSize: '51-200',
            status: 'contacted',
            createdAt: '2026-11-13T10:00:00.000Z',
          },
        ],
        meta: { page: 1, limit: 10, total: 2, totalPages: 1 },
      },
      error: undefined,
      isLoading: false,
      mutate: mutateMock,
    } as never);
    render(<AdminApplicationsList resource="trainers" />);

    expect(screen.getAllByText('Individual').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Institute').length).toBeGreaterThan(0);
    expect(screen.getByText('Alpha Institute')).toBeInTheDocument();
    expect(screen.getByText('Lahore')).toBeInTheDocument();
    expect(screen.getByText('51-200')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Type'), {
      target: { value: 'institute' },
    });
    expect(replaceMock).toHaveBeenCalledWith(
      '/admin/trainers?registrationType=institute',
      { scroll: false },
    );
  });

  it('renders Phase 2 institute rows for the business admin resource', () => {
    mockedUseSWR.mockReturnValue({
      data: {
        data: [
          {
            id: 'institute-1',
            companyName: 'Beta Institute',
            contactPersonName: 'Beta Contact',
            email: 'beta@example.com',
            industry: 'Technology & Software',
            status: 'pending',
            createdAt: '2026-11-14T10:00:00.000Z',
          },
        ],
        meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
      },
      error: undefined,
      isLoading: false,
      mutate: mutateMock,
    } as never);
    render(<AdminApplicationsList resource="business" />);

    expect(screen.getByRole('heading', { name: 'Institute Applications' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Beta Institute' })).toHaveAttribute(
      'href',
      '/admin/business/institute-1',
    );
    expect(screen.getByText('Beta Contact')).toBeInTheDocument();
    expect(screen.getByText('beta@example.com')).toBeInTheDocument();
    expect(screen.getByText('Technology & Software')).toBeInTheDocument();
    expect(screen.queryByText('Organization size')).not.toBeInTheDocument();
  });

  it('shows status, account state and a No password indicator for institute rows', () => {
    const unsafeName = '<img src=x onerror="alert(1)">';
    mockedUseSWR.mockReturnValue({
      data: {
        data: [
          {
            id: 'institute-1',
            companyName: unsafeName,
            contactPersonName: 'Beta Contact',
            email: 'beta@example.com',
            industry: 'Technology & Software',
            status: 'approved',
            hasPassword: false,
            isActive: true,
            approvedAt: '2026-11-15T10:00:00.000Z',
            mustChangePassword: true,
            reviewNote: 'Approved after review.',
            createdAt: '2026-11-14T10:00:00.000Z',
          },
          {
            id: 'institute-2',
            companyName: 'Gamma Institute',
            contactPersonName: 'Gamma Contact',
            email: 'gamma@example.com',
            industry: 'Education',
            status: 'pending',
            hasPassword: true,
            isActive: false,
            mustChangePassword: false,
            createdAt: '2026-11-15T10:00:00.000Z',
          },
        ],
        meta: { page: 1, limit: 10, total: 11, totalPages: 2 },
      },
      error: undefined,
      isLoading: false,
      mutate: mutateMock,
    } as never);
    const { container } = render(<AdminApplicationsList resource="business" />);

    expect(screen.getByRole('heading', { name: 'Institute Applications' })).toBeInTheDocument();
    expect(screen.getAllByText('Approved').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Pending').length).toBeGreaterThan(0);
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Suspended')).toBeInTheDocument();
    expect(screen.getByText('No password')).toBeInTheDocument();
    expect(screen.getByText(unsafeName)).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByRole('searchbox', { name: 'Search' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next page' })).toBeInTheDocument();
  });

  it('shows a useful empty state when the current query has no results', () => {
    mockedUseSWR.mockReturnValue({
      data: {
        data: [],
        meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
      },
      error: undefined,
      isLoading: false,
      mutate: mutateMock,
    } as never);
    render(<AdminApplicationsList resource="trainers" />);

    expect(screen.getByText('No submissions yet')).toBeInTheDocument();
    expect(screen.getByText('Showing 0 submissions')).toBeInTheDocument();
  });

  it('debounces text search into a URL search parameter', () => {
    vi.useFakeTimers();
    mockedUseSWR.mockReturnValue({
      data: {
        data: [],
        meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
      },
      error: undefined,
      isLoading: false,
      mutate: mutateMock,
    } as never);
    render(<AdminApplicationsList resource="trainers" />);

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
      target: { value: 'leadership' },
    });
    act(() => vi.advanceTimersByTime(300));

    expect(replaceMock).toHaveBeenCalledWith(
      '/admin/trainers?search=leadership',
      { scroll: false },
    );
  });
});
