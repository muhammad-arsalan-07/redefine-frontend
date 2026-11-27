import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import useSWR from 'swr';
import { ApiError } from '@/lib/api/errors';
import type { AdminCategory } from '@/types/admin';
import { AdminCategoriesList } from './AdminCategoriesList';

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
  listAdminCategories: vi.fn(),
  createAdminCategory: createMock,
  updateAdminCategory: updateMock,
  deleteAdminCategory: deleteMock,
}));

const mockedUseSWR = vi.mocked(useSWR);

function makeCategory(overrides: Partial<AdminCategory> = {}): AdminCategory {
  return {
    id: 'cat-1',
    name: 'Professional Coaching',
    slug: 'professional-coaching-abc123',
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

describe('AdminCategoriesList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders loading, empty, and error states', () => {
    setSWR(undefined, { isLoading: true });
    const { rerender } = render(<AdminCategoriesList />);
    expect(screen.getByRole('status', { name: 'Loading categories' })).toBeInTheDocument();

    setSWR([]);
    rerender(<AdminCategoriesList />);
    expect(screen.getByText('No categories yet')).toBeInTheDocument();

    setSWR(undefined, { error: new Error('Request failed') });
    rerender(<AdminCategoriesList />);
    expect(screen.getByText('Unable to load categories')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('renders list with plain-text name, count, and created date', () => {
    const unsafeName = '<img src=x onerror=alert(1)>';
    setSWR([makeCategory({ name: unsafeName, programCount: 3 })]);
    const { container } = render(<AdminCategoriesList />);

    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Programs' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Created' })).toBeInTheDocument();
    expect(screen.getByText(unsafeName)).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();
  });

  it('creates a category and sends payload', async () => {
    createMock.mockResolvedValue(makeCategory({ name: 'New Category' }));
    setSWR([]);
    render(<AdminCategoriesList />);

    fireEvent.click(screen.getByRole('button', { name: 'Add category' }));
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'New Category' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create category' }));

    await waitFor(() => {
      expect(createMock).toHaveBeenCalledWith({ name: 'New Category' });
    });
    expect(mutateMock).toHaveBeenCalled();
  });

  it('renames a category and sends payload', async () => {
    updateMock.mockResolvedValue(makeCategory({ name: 'Renamed' }));
    setSWR([makeCategory()]);
    render(<AdminCategoriesList />);

    fireEvent.click(screen.getByRole('button', { name: 'Rename' }));
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Renamed' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() => {
      expect(updateMock).toHaveBeenCalledWith('cat-1', { name: 'Renamed' });
    });
  });

  it('shows duplicate-name error from backend', async () => {
    createMock.mockRejectedValue(new ApiError('A category with this name already exists.', 409));
    setSWR([]);
    render(<AdminCategoriesList />);

    fireEvent.click(screen.getByRole('button', { name: 'Add category' }));
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Duplicate' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create category' }));

    expect(await screen.findByText('A category with this name already exists.')).toBeInTheDocument();
  });

  it('confirms delete and shows 409 in-use message clearly', async () => {
    deleteMock.mockRejectedValue(
      new ApiError('Category is used by 2 programs and cannot be deleted.', 409),
    );
    setSWR([makeCategory({ name: 'In Use', programCount: 2 })]);
    render(<AdminCategoriesList />);

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete category' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

    expect(
      await screen.findByText('Category is used by 2 programs and cannot be deleted.'),
    ).toBeInTheDocument();
    expect(deleteMock).toHaveBeenCalledWith('cat-1');
  });

  it('redirects to admin login on 401', () => {
    setSWR(undefined, { error: new ApiError('Unauthorized', 401) });
    render(<AdminCategoriesList />);
    expect(replaceMock).toHaveBeenCalledWith('/admin/login');
  });
});
