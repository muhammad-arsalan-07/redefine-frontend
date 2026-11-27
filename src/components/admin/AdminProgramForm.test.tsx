import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createAdminProgram,
  listAdminCategories,
  listAdminLocations,
  removeAdminProgramImage,
  updateAdminProgram,
  uploadAdminProgramImage,
} from '@/lib/api/admin';
import { ApiError } from '@/lib/api/errors';
import type { AdminProgram } from '@/types/admin';
import { AdminProgramForm } from './AdminProgramForm';

const { pushMock, refreshMock, replaceMock } = vi.hoisted(() => ({
  pushMock: vi.fn(),
  refreshMock: vi.fn(),
  replaceMock: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock, refresh: refreshMock, replace: replaceMock }),
}));

vi.mock('@/lib/api/admin', () => ({
  createAdminProgram: vi.fn(),
  updateAdminProgram: vi.fn(),
  listAdminCategories: vi.fn(),
  listAdminLocations: vi.fn(),
  uploadAdminProgramImage: vi.fn(),
  removeAdminProgramImage: vi.fn(),
}));

const mockedCreate = vi.mocked(createAdminProgram);
const mockedUpdate = vi.mocked(updateAdminProgram);
const mockedListCategories = vi.mocked(listAdminCategories);
const mockedListLocations = vi.mocked(listAdminLocations);
const mockedUploadImage = vi.mocked(uploadAdminProgramImage);
const mockedRemoveImage = vi.mocked(removeAdminProgramImage);

function futureDate(): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 2);
  return date.toISOString().slice(0, 10);
}

const categories = [
  { id: 'cat-open', name: 'Open Enrollment Programs', slug: 'open-enrollment-programs', programCount: 1, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' },
  { id: 'cat-retreat', name: 'Executive Team Retreats', slug: 'executive-team-retreats', programCount: 0, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' },
];
const locations = [
  { id: 'loc-lahore', name: 'Lahore', slug: 'lahore', programCount: 1, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' },
  { id: 'loc-karachi', name: 'Karachi', slug: 'karachi', programCount: 0, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' },
];

const program: AdminProgram = {
  id: 'prog-1',
  title: 'Leadership Essentials',
  slug: 'leadership-essentials-abc123',
  category: { id: 'cat-open', name: 'Open Enrollment Programs' },
  description: 'A practical leadership program for emerging managers in growing teams.',
  shortDescription: 'A practical leadership program.',
  startDate: `${futureDate()}T00:00:00.000Z`,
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
  reviewNote: 'Please clarify the venue.',
  imageUrl: null,
};

async function fillValidForm() {
  await screen.findByRole('option', { name: 'Open Enrollment Programs' });
  fireEvent.change(screen.getByLabelText('Program Name'), { target: { value: 'Team Retreat' } });
  fireEvent.change(screen.getByLabelText('Category'), {
    target: { value: 'cat-retreat' },
  });
  fireEvent.change(screen.getByLabelText('Description'), {
    target: { value: 'A two-day retreat focused on alignment, trust and collaboration.' },
  });
  fireEvent.change(screen.getByLabelText('Date'), { target: { value: futureDate() } });
  fireEvent.change(screen.getByLabelText('Time'), { target: { value: '10:15' } });
  fireEvent.change(screen.getByLabelText('Location'), { target: { value: 'loc-karachi' } });
  fireEvent.change(screen.getByLabelText('Total Seats'), { target: { value: '25' } });
  fireEvent.change(screen.getByLabelText('Total Days'), { target: { value: '2' } });
  fireEvent.change(screen.getByLabelText('Price (PKR)'), { target: { value: '20000' } });
}

const CONTENT_FIELDS = [
  'categoryId',
  'description',
  'locationId',
  'price',
  'startDate',
  'startTime',
  'title',
  'totalDays',
  'totalSeats',
];

describe('AdminProgramForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedCreate.mockResolvedValue(program);
    mockedUpdate.mockResolvedValue(program);
    mockedListCategories.mockResolvedValue(categories);
    mockedListLocations.mockResolvedValue(locations);
    mockedUploadImage.mockResolvedValue({ ...program, imageUrl: '/api/v1/admin/programs/prog-1/image?v=1' });
    mockedRemoveImage.mockResolvedValue({ ...program, imageUrl: null });
  });

  it('reuses the nine content fields and adds a checked publish option on create', async () => {
    render(<AdminProgramForm />);

    for (const label of [
      'Program Name',
      'Category',
      'Description',
      'Date',
      'Time',
      'Location',
      'Total Seats',
      'Total Days',
      'Price (PKR)',
    ]) {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    }
    expect(screen.getByRole('checkbox', { name: /Publish immediately/ })).toBeChecked();
    expect(await screen.findByRole('option', { name: 'Open Enrollment Programs' })).toBeInTheDocument();
  });

  it('creates with the Phase 5 payload plus isPublished, defaulting to true', async () => {
    render(<AdminProgramForm />);
    await fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: 'Create Program' }));

    await waitFor(() => expect(mockedCreate).toHaveBeenCalledTimes(1));
    const payload = mockedCreate.mock.calls[0][0];
    expect(Object.keys(payload).sort()).toEqual([...CONTENT_FIELDS, 'isPublished'].sort());
    expect(payload).toMatchObject({
      title: 'Team Retreat',
      categoryId: 'cat-retreat',
      locationId: 'loc-karachi',
      startDate: futureDate(),
      totalSeats: 25,
      totalDays: 2,
      price: 20000,
      isPublished: true,
    });
    expect(pushMock).toHaveBeenCalledWith('/admin/programs');
    expect(refreshMock).toHaveBeenCalled();
  });

  it('sends isPublished false when Publish immediately is unchecked', async () => {
    render(<AdminProgramForm />);
    await fillValidForm();
    fireEvent.click(screen.getByRole('checkbox', { name: /Publish immediately/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Create Program' }));

    await waitFor(() => expect(mockedCreate).toHaveBeenCalledTimes(1));
    expect(mockedCreate.mock.calls[0][0]).toMatchObject({ isPublished: false });
  });

  it('edits with only the nine content fields and no publish or review fields', async () => {
    render(<AdminProgramForm program={program} />);

    await screen.findByRole('option', { name: 'Open Enrollment Programs' });
    expect(screen.queryByRole('checkbox', { name: /Publish immediately/ })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Program Name'), {
      target: { value: 'Advanced Leadership' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => expect(mockedUpdate).toHaveBeenCalledTimes(1));
    const [id, payload] = mockedUpdate.mock.calls[0];
    expect(id).toBe('prog-1');
    expect(Object.keys(payload).sort()).toEqual([...CONTENT_FIELDS].sort());
    expect(payload).toMatchObject({ title: 'Advanced Leadership', categoryId: 'cat-open', locationId: 'loc-lahore' });
    expect(mockedCreate).not.toHaveBeenCalled();
    expect(pushMock).toHaveBeenCalledWith('/admin/programs');
  });

  it('redirects to the admin login page on a 401 while saving', async () => {
    mockedCreate.mockRejectedValueOnce(new ApiError('Unauthorized', 401));
    render(<AdminProgramForm />);
    await fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: 'Create Program' }));

    await waitFor(() => expect(replaceMock).toHaveBeenCalledWith('/admin/login'));
    expect(pushMock).not.toHaveBeenCalled();
  });

  it('loads categories and locations from admin endpoints', async () => {
    render(<AdminProgramForm />);
    await screen.findByRole('option', { name: 'Open Enrollment Programs' });
    expect(mockedListCategories).toHaveBeenCalledTimes(1);
    expect(mockedListLocations).toHaveBeenCalledTimes(1);
  });

  it('shows empty state and disables submit when options are unavailable', async () => {
    mockedListCategories.mockResolvedValueOnce([]);
    mockedListLocations.mockResolvedValueOnce([]);
    render(<AdminProgramForm />);

    expect(await screen.findByText('No categories available yet. Please contact the RE-DEFINE team.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create Program' })).toBeDisabled();
  });

  it('shows an error state when option loading fails', async () => {
    mockedListCategories.mockRejectedValueOnce(new Error('Network down'));
    mockedListLocations.mockResolvedValueOnce(locations);
    render(<AdminProgramForm />);

    expect(await screen.findByText('Unable to load form options')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create Program' })).toBeDisabled();
  });

  it('preselects saved ids and shows validation when a saved id is missing', async () => {
    mockedListCategories.mockResolvedValueOnce([{ id: 'cat-other', name: 'Other Category', slug: 'other-category', programCount: 0, createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z' }]);
    mockedListLocations.mockResolvedValueOnce(locations);
    render(<AdminProgramForm program={program} />);

    expect(await screen.findByText('The saved category is no longer available. Select another category.')).toBeInTheDocument();
    expect(screen.getByLabelText('Category')).toHaveValue('cat-open');
    expect(screen.getByLabelText('Location')).toHaveValue('loc-lahore');
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
    await waitFor(() => expect(mockedUpdate).not.toHaveBeenCalled());
  });
  it('submits create then uploads image in two-step flow', async () => {
    const { container } = render(<AdminProgramForm />);
    await fillValidForm();

    class MockImage {
      naturalWidth = 1200;
      naturalHeight = 750;
      onload: null | (() => void) = null;
      onerror: null | (() => void) = null;
      set src(_v: string) { queueMicrotask(() => this.onload?.()); }
    }
    vi.stubGlobal('Image', MockImage as unknown as typeof Image);
    const createObjectURL = vi.fn(() => 'blob:preview');
    const revokeObjectURL = vi.fn();
    const originalCreate = URL.createObjectURL;
    const originalRevoke = URL.revokeObjectURL;
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;

    const file = new File(['img'], 'photo.jpg', { type: 'image/jpeg' });
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => expect(screen.getByAltText('Selected program image preview')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: 'Create Program' }));

    await waitFor(() => expect(mockedCreate).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(mockedUploadImage).toHaveBeenCalledWith('prog-1', file));
    expect(mockedCreate.mock.invocationCallOrder[0]).toBeLessThan(mockedUploadImage.mock.invocationCallOrder[0]);
    expect(pushMock).toHaveBeenCalledWith('/admin/programs');

    URL.createObjectURL = originalCreate;
    URL.revokeObjectURL = originalRevoke;
  });

  it('keeps user on edit screen and retries image action without creating duplicates', async () => {
    mockedCreate.mockResolvedValueOnce({ ...program, id: 'prog-created' });
    mockedUploadImage.mockRejectedValueOnce(new Error('Upload failed'));
    mockedUploadImage.mockResolvedValueOnce({ ...program, id: 'prog-created', imageUrl: '/api/v1/admin/programs/prog-created/image?v=1' });

    const { container } = render(<AdminProgramForm />);
    await fillValidForm();

    class MockImage {
      naturalWidth = 1200;
      naturalHeight = 750;
      onload: null | (() => void) = null;
      onerror: null | (() => void) = null;
      set src(_v: string) { queueMicrotask(() => this.onload?.()); }
    }
    vi.stubGlobal('Image', MockImage as unknown as typeof Image);
    const originalCreate = URL.createObjectURL;
    const originalRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:preview');
    URL.revokeObjectURL = vi.fn();

    const file = new File(['img'], 'photo.jpg', { type: 'image/jpeg' });
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });
    await waitFor(() => expect(screen.getByAltText('Selected program image preview')).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: 'Create Program' }));

    await waitFor(() => expect(screen.getByText('Program saved, but image action failed')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Retry image action' })).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Retry image action' }));

    await waitFor(() => expect(mockedUploadImage).toHaveBeenCalledTimes(2));
    expect(mockedCreate).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(pushMock).toHaveBeenCalledWith('/admin/programs'));

    URL.createObjectURL = originalCreate;
    URL.revokeObjectURL = originalRevoke;
  });

  it('removes an existing image on save', async () => {
    render(<AdminProgramForm program={{ ...program, imageUrl: '/api/v1/admin/programs/prog-1/image?v=1' }} />);
    await screen.findByRole('option', { name: 'Open Enrollment Programs' });

    expect(screen.getByAltText('Current program image')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => expect(mockedUpdate).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(mockedRemoveImage).toHaveBeenCalledWith('prog-1'));
    expect(mockedUpdate.mock.invocationCallOrder[0]).toBeLessThan(mockedRemoveImage.mock.invocationCallOrder[0]);
  });

});
