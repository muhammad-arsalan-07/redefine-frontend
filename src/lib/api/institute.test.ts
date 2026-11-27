import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from './client';
import {
  changePassword,
  createInstituteProgram,
  deleteInstituteProgram,
  getInstituteProgram,
  listInstitutePrograms,
  login,
  logout,
  me,
  updateInstituteProgram,
} from './institute';

vi.mock('./client', () => ({
  API_BASE_URL: '/api/v1',
  api: {
    get: vi.fn(),
    getWithMeta: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockedGet = vi.mocked(api.get);
const mockedGetWithMeta = vi.mocked(api.getWithMeta);
const mockedPost = vi.mocked(api.post);
const mockedPatch = vi.mocked(api.patch);
const mockedDelete = vi.mocked(api.delete);

describe('institute API client', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('posts credentials to /institute/auth/login', async () => {
    const response = {
      institute: {
        id: 'ins-001',
        companyName: 'Example Institute',
        email: 'institute@example.com',
        status: 'approved' as const,
        mustChangePassword: false,
      },
    };
    mockedPost.mockResolvedValueOnce(response);

    const result = await login({
      email: 'institute@example.com',
      password: 'Password123',
    });

    expect(mockedPost).toHaveBeenCalledWith('/institute/auth/login', {
      email: 'institute@example.com',
      password: 'Password123',
    });
    expect(result).toEqual(response);
  });

  it('posts to /institute/auth/logout', async () => {
    mockedPost.mockResolvedValueOnce({ loggedOut: true });

    const result = await logout();

    expect(mockedPost).toHaveBeenCalledWith('/institute/auth/logout');
    expect(result).toEqual({ loggedOut: true });
  });

  it('gets the session from /institute/auth/me', async () => {
    const response = {
      institute: {
        id: 'ins-001',
        companyName: 'Example Institute',
        email: 'institute@example.com',
        status: 'approved' as const,
        mustChangePassword: true,
      },
    };
    mockedGet.mockResolvedValueOnce(response);

    const result = await me();

    expect(mockedGet).toHaveBeenCalledWith('/institute/auth/me');
    expect(result).toEqual(response);
  });

  it('posts to /institute/auth/change-password', async () => {
    mockedPost.mockResolvedValueOnce({ changed: true });

    const result = await changePassword({
      currentPassword: 'OldPassword123',
      newPassword: 'NewPassword123',
    });

    expect(mockedPost).toHaveBeenCalledWith('/institute/auth/change-password', {
      currentPassword: 'OldPassword123',
      newPassword: 'NewPassword123',
    });
    expect(result).toEqual({ changed: true });
  });

  const programPayload = {
    title: 'Leadership Essentials',
    categoryId: 'cat-open',
    description: 'A practical leadership program for emerging managers in growing teams.',
    startDate: '2026-12-01',
    startTime: '09:30',
    locationId: 'loc-lahore',
    totalSeats: 30,
    totalDays: 2,
    price: 15000,
  };

  const program = {
    id: 'prog-001',
    slug: 'leadership-essentials-abc123',
    title: 'Leadership Essentials',
    category: { id: 'cat-open', name: 'Open Enrollment Programs' },
    description: 'A practical leadership program for emerging managers in growing teams.',
    shortDescription: 'A practical leadership program for emerging managers in growing teams.',
    startDate: '2026-12-01',
    startTime: '09:30',
    location: { id: 'loc-lahore', name: 'Lahore' },
    totalSeats: 30,
    totalDays: 2,
    price: 15000,
    status: 'pending' as const,
    isPublished: false,
    currency: 'PKR',
    source: 'institute',
  };

  it('gets the institute program list with pagination metadata', async () => {
    const response = {
      data: [program],
      meta: { page: 1, limit: 10, total: 1, totalPages: 1 },
    };
    mockedGetWithMeta.mockResolvedValueOnce(response as never);

    const result = await listInstitutePrograms({ page: 1, limit: 10, status: 'pending' });

    expect(mockedGetWithMeta).toHaveBeenCalledWith('/institute/programs', {
      query: { page: 1, limit: 10, status: 'pending' },
    });
    expect(result).toEqual(response);
  });

  it('rejects a program list without pagination metadata', async () => {
    mockedGetWithMeta.mockResolvedValueOnce({ data: [program] } as never);

    await expect(listInstitutePrograms({})).rejects.toThrow(/pagination metadata/i);
  });

  it('gets, creates, updates and deletes an owned program', async () => {
    mockedGet.mockResolvedValueOnce(program as never);
    mockedPost.mockResolvedValueOnce(program as never);
    mockedPatch.mockResolvedValueOnce(program as never);
    mockedDelete.mockResolvedValueOnce({ id: 'prog-001', deleted: true } as never);

    expect(await getInstituteProgram('prog-001')).toEqual(program);
    expect(mockedGet).toHaveBeenCalledWith('/institute/programs/prog-001');

    expect(await createInstituteProgram(programPayload)).toEqual(program);
    expect(mockedPost).toHaveBeenCalledWith('/institute/programs', programPayload);

    expect(await updateInstituteProgram('prog-001', programPayload)).toEqual(program);
    expect(mockedPatch).toHaveBeenCalledWith('/institute/programs/prog-001', programPayload);

    expect(await deleteInstituteProgram('prog-001')).toEqual({ id: 'prog-001', deleted: true });
    expect(mockedDelete).toHaveBeenCalledWith('/institute/programs/prog-001');
  });
});
