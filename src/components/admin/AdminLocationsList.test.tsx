import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import useSWR from 'swr';
import { ApiError } from '@/lib/api/errors';
import type { AdminLocation } from '@/types/admin';
import { AdminLocationsList } from './AdminLocationsList';

const { replaceMock, createMock, updateMock, deleteMock, mutateMock } = vi.hoisted(() => ({
  replaceMock: vi.fn(),
  createMock: vi.fn(),
  updateMock: vi.fn(),
  deleteMock: vi.fn(),
  mutateMock: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: replaceMock }),
}));

vi.mock('swr', () => ({
  default: vi.fn(),
}));

vi.mock('@/lib/api/admin', () => ({
  listAdminLocations: vi.fn(),
  createAdminLocation: createMock,
  updateAdminLocation: updateMock,
  deleteAdminLocation: deleteMock,
}));

const mockedUseSWR = vi.mocked(useSWR);

function makeLocation(overrides: Partial<AdminLocation> = {}): AdminLocation {
  return {
    id: 'loc-1',
    name: 'Karachi',
    slug: 'karachi-abc123',
    programCount: 0,
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '2026-11-01T10:00:00.000Z',
    ...overrides,
  };
}

function setSWR(data: unknown, overrides: { error?: unknown; isLoading?: boolean } = {}) {
  mutateMock.mockResolvedValue(undefined);
  mockedUseSWR.mockReturnValue({
    data,
    error: overrides.error,
    isLoading: overrides.isLoading ?? false,
    mutate: mutateMock,
  } as never);
}

describe('AdminLocationsList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading, empty, and error states', () => {
    setSWR(undefined, { isLoading: true });
    const { rerender } = render(<AdminLocationsList />);
    expect(screen.getByRole('status', { name: 'Loading locations' })).toBeInTheDocument();

    setSWR([]);
    rerender(<AdminLocationsList />);
    expect(screen.getByText('No locations yet')).toBeInTheDocument();

    setSWR(undefined, { error: new Error('Request failed') });
    rerender(<AdminLocationsList />);
    expect(screen.getByText('Unable to load locations')).toBeInTheDocument();
  });

  it('creates, renames, and deletes with correct payloads and 409 display', async () => {
    createMock.mockResolvedValue(makeLocation({ name: 'Lahore' }));
    updateMock.mockResolvedValue(makeLocation({ name: 'Lahore City' }));
    deleteMock.mockRejectedValue(
      new ApiError('Location is used by 1 program and cannot be deleted.', 409),
    );
    setSWR([makeLocation({ name: 'In Use', programCount: 1 })]);
    render(<AdminLocationsList />);

    fireEvent.click(screen.getByRole('button', { name: 'Add location' }));
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Lahore' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create location' }));
    await waitFor(() => expect(createMock).toHaveBeenCalledWith({ name: 'Lahore' }));

    fireEvent.click(screen.getByRole('button', { name: 'Rename' }));
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Lahore City' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(updateMock).toHaveBeenCalledWith('loc-1', { name: 'Lahore City' }));

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete location' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));
    expect(
      await screen.findByText('Location is used by 1 program and cannot be deleted.'),
    ).toBeInTheDocument();
  });

  it('shows duplicate-name error and redirects on 401', async () => {
    createMock.mockRejectedValue(new ApiError('A location with this name already exists.', 409));
    setSWR([]);
    const { rerender } = render(<AdminLocationsList />);

    fireEvent.click(screen.getByRole('button', { name: 'Add location' }));
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Karachi' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create location' }));
    expect(await screen.findByText('A location with this name already exists.')).toBeInTheDocument();

    setSWR(undefined, { error: new ApiError('Unauthorized', 401) });
    rerender(<AdminLocationsList />);
    expect(replaceMock).toHaveBeenCalledWith('/admin/login');
  });
});
