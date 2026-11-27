import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createInstituteProgram,
  deleteInstituteProgram,
  getInstituteProgramOptions,
  removeInstituteProgramImage,
  updateInstituteProgram,
  uploadInstituteProgramImage,
} from '@/lib/api/institute';
import { ApiError } from '@/lib/api/errors';
import type { InstituteProgram } from '@/types/institute';
import { InstituteProgramForm } from './InstituteProgramForm';

const mockPush = vi.fn();
const mockRefresh = vi.fn();
const mockReplace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, refresh: mockRefresh, replace: mockReplace }),
}));

vi.mock('@/lib/api/institute', () => ({
  createInstituteProgram: vi.fn(),
  updateInstituteProgram: vi.fn(),
  deleteInstituteProgram: vi.fn(),
  getInstituteProgramOptions: vi.fn(),
  uploadInstituteProgramImage: vi.fn(),
  removeInstituteProgramImage: vi.fn(),
}));

const mockedCreate = vi.mocked(createInstituteProgram);
const mockedUpdate = vi.mocked(updateInstituteProgram);
const mockedDelete = vi.mocked(deleteInstituteProgram);
const mockedGetOptions = vi.mocked(getInstituteProgramOptions);
const mockedUploadImage = vi.mocked(uploadInstituteProgramImage);
const mockedRemoveImage = vi.mocked(removeInstituteProgramImage);

function futureDate(): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 2);
  return date.toISOString().slice(0, 10);
}

const options = {
  categories: [
    { id: 'cat-open', name: 'Open Enrollment Programs' },
    { id: 'cat-retreat', name: 'Executive Team Retreats' },
    { id: 'cat-youth', name: 'Student & Youth Development Programs' },
  ],
  locations: [
    { id: 'loc-lahore', name: 'Lahore' },
    { id: 'loc-karachi', name: 'Karachi' },
  ],
};

const program: InstituteProgram = {
  id: 'prog-001',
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
  status: 'pending',
  isPublished: false,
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

describe('InstituteProgramForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedGetOptions.mockResolvedValue(options);
    mockedUploadImage.mockResolvedValue({ ...program, imageUrl: '/api/v1/institute/programs/prog-001/image?v=1' });
    mockedRemoveImage.mockResolvedValue({ ...program, imageUrl: null });
  });

  it('renders exactly the nine editable fields', async () => {
    render(<InstituteProgramForm />);

    expect(screen.getByLabelText('Program Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Category')).toBeInTheDocument();
    expect(screen.getByLabelText('Description')).toBeInTheDocument();
    expect(screen.getByLabelText('Date')).toBeInTheDocument();
    expect(screen.getByLabelText('Time')).toBeInTheDocument();
    expect(screen.getByLabelText('Location')).toBeInTheDocument();
    expect(screen.getByLabelText('Total Seats')).toBeInTheDocument();
    expect(screen.getByLabelText('Total Days')).toBeInTheDocument();
    expect(screen.getByLabelText('Price (PKR)')).toBeInTheDocument();
    expect(await screen.findByRole('option', { name: 'Open Enrollment Programs' })).toBeInTheDocument();
    expect(
      screen.getByRole('option', { name: 'Student & Youth Development Programs' }),
    ).toBeInTheDocument();
  });

  it('shows field errors and does not call the API for invalid values', async () => {
    render(<InstituteProgramForm />);
    await screen.findByRole('option', { name: 'Open Enrollment Programs' });

    fireEvent.click(screen.getByRole('button', { name: 'Create Program' }));

    await waitFor(() => {
      expect(screen.getByText('Program Name must be at least 2 characters.')).toBeInTheDocument();
    });
    expect(screen.getByText('Select a category.')).toBeInTheDocument();
    expect(screen.getByText('Select a location.')).toBeInTheDocument();
    expect(screen.getByText('Enter a time in HH:mm format.')).toBeInTheDocument();
    expect(mockedCreate).not.toHaveBeenCalled();
  });

  it('creates a program with only allowed payload fields', async () => {
    mockedCreate.mockResolvedValueOnce(program);

    render(<InstituteProgramForm />);
    await fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: 'Create Program' }));

    await waitFor(() => {
      expect(mockedCreate).toHaveBeenCalledTimes(1);
    });
    const payload = mockedCreate.mock.calls[0][0];
    expect(Object.keys(payload).sort()).toEqual(
      [
        'categoryId',
        'description',
        'locationId',
        'price',
        'startDate',
        'startTime',
        'title',
        'totalDays',
        'totalSeats',
      ].sort(),
    );
    expect(payload).toMatchObject({
      title: 'Team Retreat',
      categoryId: 'cat-retreat',
      locationId: 'loc-karachi',
      totalSeats: 25,
      totalDays: 2,
      price: 20000,
    });
    expect(payload).not.toHaveProperty('category');
    expect(payload).not.toHaveProperty('location');
    expect(mockPush).toHaveBeenCalledWith('/institute/programs');
  });

  it('shows the review notice and hides delete for approved programs', async () => {
    render(<InstituteProgramForm program={{ ...program, status: 'approved' }} />);
    await screen.findByRole('option', { name: 'Open Enrollment Programs' });

    expect(
      screen.getByText('Editing an approved or rejected program (including its image) sends it back for review.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete Program' })).not.toBeInTheDocument();
  });

  it('offers delete with confirmation for pending and rejected programs', async () => {
    mockedDelete.mockResolvedValue({ id: 'prog-001', deleted: true });

    const { unmount } = render(<InstituteProgramForm program={program} />);
    await screen.findByRole('option', { name: 'Open Enrollment Programs' });
    expect(screen.getByRole('button', { name: 'Delete Program' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Delete Program' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() => {
      expect(mockedDelete).toHaveBeenCalledWith('prog-001');
    });
    unmount();

    render(<InstituteProgramForm program={{ ...program, status: 'rejected' }} />);
    await screen.findByRole('option', { name: 'Open Enrollment Programs' });
    expect(screen.getByRole('button', { name: 'Delete Program' })).toBeInTheDocument();
  });

  it('redirects to the institute login page on a 401 while deleting', async () => {
    mockedDelete.mockRejectedValueOnce(new ApiError('Unauthorized', 401));

    render(<InstituteProgramForm program={program} />);
    await screen.findByRole('option', { name: 'Open Enrollment Programs' });
    fireEvent.click(screen.getByRole('button', { name: 'Delete Program' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/institute/login');
    });
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('updates an owned program through PATCH', async () => {
    mockedUpdate.mockResolvedValueOnce({ ...program, status: 'pending' });

    render(<InstituteProgramForm program={program} />);
    await screen.findByRole('option', { name: 'Open Enrollment Programs' });
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(mockedUpdate).toHaveBeenCalledWith('prog-001', expect.any(Object));
    });
    expect(mockedCreate).not.toHaveBeenCalled();
  });

  it('redirects to the institute login page on a 401 while saving', async () => {
    mockedCreate.mockRejectedValueOnce(new ApiError('Unauthorized', 401));

    render(<InstituteProgramForm />);
    await fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: 'Create Program' }));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/institute/login');
    });
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('loads options from the institute endpoint', async () => {
    render(<InstituteProgramForm />);
    await screen.findByRole('option', { name: 'Open Enrollment Programs' });
    expect(mockedGetOptions).toHaveBeenCalledTimes(1);
  });

  it('shows empty state and disables submit when options are unavailable', async () => {
    mockedGetOptions.mockResolvedValueOnce({ categories: [], locations: [] });
    render(<InstituteProgramForm />);

    expect(await screen.findByText('No categories available yet. Please contact the RE-DEFINE team.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create Program' })).toBeDisabled();
  });

  it('shows an error state when option loading fails', async () => {
    mockedGetOptions.mockRejectedValueOnce(new Error('Network down'));
    render(<InstituteProgramForm />);

    expect(await screen.findByText('Unable to load form options')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create Program' })).toBeDisabled();
  });

  it('preselects saved ids and shows validation when a saved id is missing', async () => {
    mockedGetOptions.mockResolvedValueOnce({
      categories: [{ id: 'cat-other', name: 'Other Category' }],
      locations: options.locations,
    });
    render(<InstituteProgramForm program={program} />);

    expect(await screen.findByText('The saved category is no longer available. Select another category.')).toBeInTheDocument();
    expect(screen.getByLabelText('Category')).toHaveValue('cat-open');
    expect(screen.getByLabelText('Location')).toHaveValue('loc-lahore');
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));
    await waitFor(() => expect(mockedUpdate).not.toHaveBeenCalled());
  });
});
