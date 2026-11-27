import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from './client';
import {
  changePassword,
  getInstituteApplication,
  getStats,
  issueInstituteTemporaryPassword,
  listInstituteApplications,
  listTrainerApplications,
  login,
  logout,
  me,
  setInstituteAccountActive,
  updateContactMessage,
  updateInstituteApplication,
  updateTrainerApplication,
} from './admin';

vi.mock('./client', () => ({
  API_BASE_URL: '/api/v1',
  api: {
    get: vi.fn(),
    getWithMeta: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
  },
}));

const mockedGet = vi.mocked(api.get);
const mockedGetWithMeta = vi.mocked(api.getWithMeta);
const mockedPost = vi.mocked(api.post);
const mockedPatch = vi.mocked(api.patch);

describe('admin API client', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('posts credentials to /auth/login', async () => {
    const mockUser = {
      admin: {
        id: 'adm-123',
        name: 'Mehnaz Majeed',
        email: 'admin@redefine.example',
      },
    };
    mockedPost.mockResolvedValueOnce(mockUser);

    const result = await login({
      email: 'admin@redefine.example',
      password: 'StrongPassword123!',
    });

    expect(mockedPost).toHaveBeenCalledWith('/auth/login', {
      email: 'admin@redefine.example',
      password: 'StrongPassword123!',
    });
    expect(result).toEqual(mockUser);
  });

  it('posts to /auth/logout', async () => {
    mockedPost.mockResolvedValueOnce({ loggedOut: true });

    const result = await logout();

    expect(mockedPost).toHaveBeenCalledWith('/auth/logout');
    expect(result).toEqual({ loggedOut: true });
  });

  it('gets session from /auth/me', async () => {
    const mockUser = {
      admin: {
        id: 'adm-123',
        name: 'Mehnaz Majeed',
        email: 'admin@redefine.example',
        lastLoginAt: '2026-11-12T10:00:00.000Z',
      },
    };
    mockedGet.mockResolvedValueOnce(mockUser);

    const result = await me();

    expect(mockedGet).toHaveBeenCalledWith('/auth/me');
    expect(result).toEqual(mockUser);
  });

  it('gets stats from /admin/dashboard/stats', async () => {
    const mockStats = {
      trainerApplications: { total: 10, pending: 4, contacted: 3, approved: 2, rejected: 1 },
      instituteApplications: { total: 5, pending: 2, contacted: 1, approved: 1, rejected: 1 },
      contactMessages: { total: 12, new: 4, handled: 8 },
      recent: {
        trainerApplications: [],
        instituteApplications: [],
        contactMessages: [],
      },
    };
    mockedGet.mockResolvedValueOnce(mockStats);

    const result = await getStats();

    expect(mockedGet).toHaveBeenCalledWith('/admin/dashboard/stats');
    expect(result).toEqual(mockStats);
  });

  it('posts to /auth/change-password with current and new password', async () => {
    mockedPost.mockResolvedValueOnce({ changed: true });

    const result = await changePassword({
      currentPassword: 'OldPassword123!',
      newPassword: 'NewStrongPassword456#',
    });

    expect(mockedPost).toHaveBeenCalledWith('/auth/change-password', {
      currentPassword: 'OldPassword123!',
      newPassword: 'NewStrongPassword456#',
    });
    expect(result).toEqual({ changed: true });
  });

  it('passes list filters as API query parameters and keeps pagination metadata', async () => {
    const response = {
      data: [],
      meta: { page: 2, limit: 25, total: 26, totalPages: 2 },
    };
    mockedGetWithMeta.mockResolvedValueOnce(response);

    const result = await listTrainerApplications({
      page: 2,
      limit: 25,
      search: 'coach',
      status: 'pending',
      sortBy: 'createdAt',
      order: 'desc',
      from: '2026-11-01',
    });

    expect(mockedGetWithMeta).toHaveBeenCalledWith('/admin/trainer-applications', {
      query: {
        page: 2,
        limit: 25,
        search: 'coach',
        status: 'pending',
        sortBy: 'createdAt',
        order: 'desc',
        from: '2026-11-01',
      },
    });
    expect(result).toEqual(response);
  });

  it('uses the Phase 2 institute endpoints for list, detail and update', async () => {
    const response = {
      data: [],
      meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
    };
    mockedGetWithMeta.mockResolvedValueOnce(response);
    mockedGet.mockResolvedValueOnce({ id: 'institute-1' });
    mockedPatch.mockResolvedValueOnce({ id: 'institute-1' });

    await listInstituteApplications({ page: 1, limit: 10, sortBy: 'createdAt', order: 'desc' });
    await getInstituteApplication('institute-1');
    await updateInstituteApplication('institute-1', { status: 'approved' });

    expect(mockedGetWithMeta).toHaveBeenCalledWith('/admin/institute-applications', {
      query: { page: 1, limit: 10, sortBy: 'createdAt', order: 'desc' },
    });
    expect(mockedGet).toHaveBeenCalledWith('/admin/institute-applications/institute-1');
    expect(mockedPatch).toHaveBeenCalledWith('/admin/institute-applications/institute-1', {
      status: 'approved',
    });
  });

  it('sends application status and notes in the expected patch payloads', async () => {
    mockedPatch.mockResolvedValueOnce({ id: 'trainer-1' });
    mockedPatch.mockResolvedValueOnce({ id: 'trainer-1' });

    await updateTrainerApplication('trainer-1', { status: 'approved' });
    await updateTrainerApplication('trainer-1', { adminNotes: 'Follow up next week.' });

    expect(mockedPatch).toHaveBeenNthCalledWith(
      1,
      '/admin/trainer-applications/trainer-1',
      { status: 'approved' },
    );
    expect(mockedPatch).toHaveBeenNthCalledWith(
      2,
      '/admin/trainer-applications/trainer-1',
      { adminNotes: 'Follow up next week.' },
    );
  });

  it('marks a contact message handled with its status payload', async () => {
    mockedPatch.mockResolvedValueOnce({ id: 'message-1' });

    await updateContactMessage('message-1', { status: 'handled' });

    expect(mockedPatch).toHaveBeenCalledWith('/admin/contact-messages/message-1', {
      status: 'handled',
    });
  });

  it('sends the Phase 4 review note, account state and temporary password requests', async () => {
    mockedPatch.mockResolvedValueOnce({ id: 'institute-1' });
    mockedPatch.mockResolvedValueOnce({ id: 'institute-1' });
    mockedPost.mockResolvedValueOnce({ temporaryPassword: 'temp-password-123' });

    await updateInstituteApplication('institute-1', {
      status: 'rejected',
      reviewNote: 'Missing registration number.',
    });
    await setInstituteAccountActive('institute-1', { isActive: false });
    const result = await issueInstituteTemporaryPassword('institute-1');

    expect(mockedPatch).toHaveBeenNthCalledWith(
      1,
      '/admin/institute-applications/institute-1',
      { status: 'rejected', reviewNote: 'Missing registration number.' },
    );
    expect(mockedPatch).toHaveBeenNthCalledWith(
      2,
      '/admin/institute-applications/institute-1/account',
      { isActive: false },
    );
    expect(mockedPost).toHaveBeenCalledWith(
      '/admin/institute-applications/institute-1/temporary-password',
    );
    expect(result).toEqual({ temporaryPassword: 'temp-password-123' });
  });
});
