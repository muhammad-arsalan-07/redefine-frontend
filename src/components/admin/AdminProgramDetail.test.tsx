import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import useSWR, { useSWRConfig } from 'swr';
import {
  deleteAdminProgram,
  publishAdminProgram,
  reviewAdminProgram,
} from '@/lib/api/admin';
import { ApiError } from '@/lib/api/errors';
import type { AdminProgram } from '@/types/admin';
import { AdminProgramDetail } from './AdminProgramDetail';

const { pushMock, refreshMock, replaceMock, mutateMock, cacheMutateMock } = vi.hoisted(() => ({
  pushMock: vi.fn(),
  refreshMock: vi.fn(),
  replaceMock: vi.fn(),
  mutateMock: vi.fn(),
  cacheMutateMock: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useParams: () => ({ id: 'prog-1' }),
  useRouter: () => ({ push: pushMock, refresh: refreshMock, replace: replaceMock }),
}));

vi.mock('swr', () => ({
  default: vi.fn(),
  useSWRConfig: vi.fn(),
}));

vi.mock('@/lib/api/admin', () => ({
  getAdminProgram: vi.fn(),
  createAdminProgram: vi.fn(),
  updateAdminProgram: vi.fn(),
  reviewAdminProgram: vi.fn(),
  publishAdminProgram: vi.fn(),
  deleteAdminProgram: vi.fn(),
}));

vi.mock('./AdminProgramForm', () => ({
  AdminProgramForm: ({ program }: { program: AdminProgram }) => (
    <div data-testid="program-form-stub">Edit form for {program.title}</div>
  ),
}));

const mockedUseSWR = vi.mocked(useSWR);
const mockedUseSWRConfig = vi.mocked(useSWRConfig);
const mockedReview = vi.mocked(reviewAdminProgram);
const mockedPublish = vi.mocked(publishAdminProgram);
const mockedDelete = vi.mocked(deleteAdminProgram);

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
    imageUrl: null,
    reviewNote: 'Please confirm the venue.',
    reviewedAt: '2026-11-10T09:00:00.000Z',
    reviewedBy: 'admin-1',
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '2026-11-11T10:00:00.000Z',
    ...overrides,
  };
}

function setSWR(
  data: unknown,
  overrides: { error?: unknown; isLoading?: boolean } = {},
) {
  mockedUseSWR.mockReturnValue({
    data,
    error: overrides.error,
    isLoading: overrides.isLoading ?? false,
    mutate: mutateMock,
  } as never);
}

describe('AdminProgramDetail', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedUseSWRConfig.mockReturnValue({ mutate: cacheMutateMock } as never);
    setSWR(makeProgram());
    mockedReview.mockResolvedValue(makeProgram({ status: 'approved', isPublished: true }));
    mockedPublish.mockResolvedValue(makeProgram({ isPublished: false }));
    mockedDelete.mockResolvedValue({ id: 'prog-1', deleted: true });
  });

  it('renders loading and error states', () => {
    setSWR(undefined, { isLoading: true });
    const { rerender } = render(<AdminProgramDetail id="prog-1" />);
    expect(screen.getByRole('status', { name: 'Loading program' })).toBeInTheDocument();

    setSWR(undefined, { error: new Error('Request failed') });
    rerender(<AdminProgramDetail id="prog-1" />);
    expect(screen.getByText('Unable to load program')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('shows every program field and renders untrusted text as plain text', () => {
    const unsafeTitle = '<img src=x onerror="alert(1)">';
    const unsafeNote = '<script>alert("note")</script>';
    setSWR(
      makeProgram({
        title: unsafeTitle,
        reviewNote: unsafeNote,
        source: 'admin',
        institute: null,
        instituteCompanyName: undefined,
        status: 'approved',
        isPublished: true,
    imageUrl: null,
      }),
    );
    const { container } = render(<AdminProgramDetail id="prog-1" />);

    for (const label of [
      'Title',
      'Slug',
      'Category',
      'Description',
      'Short description',
      'Date',
      'Time',
      'Location',
      'Total seats',
      'Total days',
      'Price',
      'Source',
      'Institute',
      'Status',
      'Published',
      'Review note',
      'Reviewed at',
      'Reviewed by',
      'Created at',
      'Last updated',
    ]) {
      expect(screen.getAllByText(label).length).toBeGreaterThan(0);
    }
    expect(screen.getAllByText('Admin').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Open Enrollment Programs').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Lahore').length).toBeGreaterThan(0);
    expect(screen.getAllByText(unsafeTitle).length).toBeGreaterThan(0);
    expect(screen.getAllByText(unsafeNote).length).toBeGreaterThan(0);
    expect(screen.getByText('PKR 15000')).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('script')).toBeNull();
  });

  it('approves and rejects pending institute programs with a trimmed plain-text note', async () => {
    render(<AdminProgramDetail id="prog-1" />);

    expect(screen.getByRole('button', { name: 'Approve' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Reject' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Publish' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Review note (optional)'), {
      target: { value: '  Verify the venue.  ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));

    await waitFor(() => {
      expect(mockedReview).toHaveBeenCalledWith('prog-1', {
        status: 'approved',
        reviewNote: 'Verify the venue.',
      });
    });
    expect(mutateMock).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Reject' }));
    await waitFor(() => {
      expect(mockedReview).toHaveBeenCalledWith('prog-1', {
        status: 'rejected',
        reviewNote: 'Verify the venue.',
      });
    });
  });

  it('disables review for admin-created programs and keeps publication available when approved', () => {
    setSWR(
      makeProgram({
        source: 'admin',
        institute: null,
        status: 'approved',
        isPublished: true,
    imageUrl: null,
      }),
    );
    render(<AdminProgramDetail id="prog-1" />);

    expect(screen.getByRole('button', { name: 'Approve' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Reject' })).toBeDisabled();
    expect(screen.getByLabelText('Review note (optional)')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Unpublish' })).toBeEnabled();
  });

  it('publishes and unpublishes approved programs only', async () => {
    setSWR(makeProgram({ status: 'approved', isPublished: false }));
    const { rerender } = render(<AdminProgramDetail id="prog-1" />);

    fireEvent.click(screen.getByRole('button', { name: 'Publish' }));
    await waitFor(() => {
      expect(mockedPublish).toHaveBeenCalledWith('prog-1', { isPublished: true });
    });

    setSWR(makeProgram({ status: 'approved', isPublished: true }));
    rerender(<AdminProgramDetail id="prog-1" />);
    fireEvent.click(screen.getByRole('button', { name: 'Unpublish' }));
    await waitFor(() => {
      expect(mockedPublish).toHaveBeenCalledWith('prog-1', { isPublished: false });
    });

    setSWR(makeProgram({ status: 'rejected', isPublished: false }));
    rerender(<AdminProgramDetail id="prog-1" />);
    expect(screen.getByRole('button', { name: 'Publish' })).toBeDisabled();
    expect(mockedPublish).toHaveBeenCalledTimes(2);
  });

  it('requires confirmation before deleting and redirects on 401', async () => {
    const { unmount } = render(<AdminProgramDetail id="prog-1" />);

    fireEvent.click(screen.getByRole('button', { name: 'Delete Program' }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAccessibleName('Delete program?');
    expect(dialog).toHaveTextContent('Leadership Essentials');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(mockedDelete).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Delete Program' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(mockedDelete).toHaveBeenCalledWith('prog-1'));
    expect(pushMock).toHaveBeenCalledWith('/admin/programs');
    expect(refreshMock).toHaveBeenCalled();
    unmount();

    mockedDelete.mockRejectedValueOnce(new ApiError('Unauthorized', 401));
    render(<AdminProgramDetail id="prog-1" />);
    fireEvent.click(screen.getByRole('button', { name: 'Delete Program' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(replaceMock).toHaveBeenCalledWith('/admin/login'));
    expect(pushMock).toHaveBeenCalledTimes(1);
  });
});
