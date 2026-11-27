import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminAccountPage from './page';
import * as adminApi from '@/lib/api/admin';
import * as adminSessionHook from '@/hooks/useAdminSession';
import { ApiError } from '@/lib/api/errors';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: vi.fn(),
    push: vi.fn(),
  }),
  usePathname: () => '/admin/account',
}));

describe('AdminAccountPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(adminSessionHook, 'useAdminSession').mockReturnValue({
      admin: {
        id: 'adm-001',
        name: 'Mehnaz Majeed',
        email: 'admin@redefine.example',
        lastLoginAt: '2026-11-12T10:00:00.000Z',
      },
      isLoading: false,
      isValidating: false,
      isUnauthorized: false,
      error: undefined,
      mutate: vi.fn(),
      logout: vi.fn(),
    });
  });

  it('renders admin details and change-password form with policy hints', () => {
    render(<AdminAccountPage />);

    expect(screen.getByText('Mehnaz Majeed')).toBeInTheDocument();
    expect(screen.getByText('admin@redefine.example')).toBeInTheDocument();
    expect(screen.getByLabelText(/^current password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^new password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^confirm new password/i)).toBeInTheDocument();
    expect(screen.getByText(/password policy requirements/i)).toBeInTheDocument();
  });

  it('validates password requirements (length, complexity, match)', async () => {
    render(<AdminAccountPage />);

    fireEvent.change(screen.getByLabelText(/^current password/i), {
      target: { value: 'OldPass123!' },
    });
    fireEvent.change(screen.getByLabelText(/^new password/i), {
      target: { value: 'short' },
    });
    fireEvent.change(screen.getByLabelText(/^confirm new password/i), {
      target: { value: 'different' },
    });
    fireEvent.click(screen.getByRole('button', { name: /update password/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/new password must be at least 12 characters long/i),
      ).toBeInTheDocument();
    });
  });

  it('calls changePassword API and shows success notification upon valid submission', async () => {
    vi.spyOn(adminApi, 'changePassword').mockResolvedValueOnce({ changed: true });

    render(<AdminAccountPage />);

    fireEvent.change(screen.getByLabelText(/^current password/i), {
      target: { value: 'OldPassword123!' },
    });
    fireEvent.change(screen.getByLabelText(/^new password/i), {
      target: { value: 'NewComplexPass2026$' },
    });
    fireEvent.change(screen.getByLabelText(/^confirm new password/i), {
      target: { value: 'NewComplexPass2026$' },
    });
    fireEvent.click(screen.getByRole('button', { name: /update password/i }));

    await waitFor(() => {
      expect(adminApi.changePassword).toHaveBeenCalledWith({
        currentPassword: 'OldPassword123!',
        newPassword: 'NewComplexPass2026$',
      });
      expect(screen.getByText(/password changed successfully/i)).toBeInTheDocument();
    });
  });

  it('shows error message when current password is wrong', async () => {
    vi.spyOn(adminApi, 'changePassword').mockRejectedValueOnce(
      new ApiError('Current password is incorrect.', 400),
    );

    render(<AdminAccountPage />);

    fireEvent.change(screen.getByLabelText(/^current password/i), {
      target: { value: 'WrongOldPass123!' },
    });
    fireEvent.change(screen.getByLabelText(/^new password/i), {
      target: { value: 'NewComplexPass2026$' },
    });
    fireEvent.change(screen.getByLabelText(/^confirm new password/i), {
      target: { value: 'NewComplexPass2026$' },
    });
    fireEvent.click(screen.getByRole('button', { name: /update password/i }));

    await waitFor(() => {
      expect(screen.getByText('Current password is incorrect.')).toBeInTheDocument();
    });
  });
});
