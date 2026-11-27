import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import InstituteAccountPage from './page';
import * as instituteApi from '@/lib/api/institute';
import * as instituteSessionHook from '@/hooks/useInstituteSession';
import { ApiError } from '@/lib/api/errors';
import type { InstituteUser } from '@/types/institute';

const institute: InstituteUser = {
  id: 'ins-001',
  companyName: 'Example Institute',
  email: 'institute@example.com',
  status: 'approved',
  mustChangePassword: false,
};

const mockMutate = vi.fn();

function mockSession(overrides: Partial<InstituteUser> = {}) {
  vi.spyOn(instituteSessionHook, 'useInstituteSession').mockReturnValue({
    institute: { ...institute, ...overrides },
    error: undefined,
    isLoading: false,
    isValidating: false,
    isUnauthorized: false,
    mutate: mockMutate,
    logout: vi.fn(),
  });
}

function fillPasswords(newPassword: string, confirmPassword = newPassword) {
  fireEvent.change(screen.getByLabelText(/^current password/i), {
    target: { value: 'CurrentPass123' },
  });
  fireEvent.change(screen.getByLabelText(/^new password/i), {
    target: { value: newPassword },
  });
  fireEvent.change(screen.getByLabelText(/^confirm new password/i), {
    target: { value: confirmPassword },
  });
}

describe('InstituteAccountPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(instituteApi, 'changePassword').mockResolvedValue({ changed: true });
    mockSession();
  });

  it('renders institute details and the change-password form', () => {
    render(<InstituteAccountPage />);

    expect(screen.getByText('Example Institute')).toBeInTheDocument();
    expect(screen.getByText('institute@example.com')).toBeInTheDocument();
    expect(screen.getByLabelText(/^current password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^new password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^confirm new password/i)).toBeInTheDocument();
    expect(screen.getByText(/password requirements/i)).toBeInTheDocument();
  });

  it('warns when a password change is required', () => {
    mockSession({ mustChangePassword: true });

    render(<InstituteAccountPage />);

    expect(
      screen.getByText('You must change your password before continuing.'),
    ).toBeInTheDocument();
  });

  it('validates the 8-character minimum', async () => {
    render(<InstituteAccountPage />);

    fillPasswords('short');
    fireEvent.click(screen.getByRole('button', { name: /update password/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/new password must be at least 8 characters long/i),
      ).toBeInTheDocument();
    });
    expect(instituteApi.changePassword).not.toHaveBeenCalled();
  });

  it('changes the password and refreshes the session', async () => {
    vi.spyOn(instituteApi, 'changePassword').mockResolvedValueOnce({ changed: true });

    render(<InstituteAccountPage />);

    fillPasswords('NewPass1234');
    fireEvent.click(screen.getByRole('button', { name: /update password/i }));

    await waitFor(() => {
      expect(instituteApi.changePassword).toHaveBeenCalledWith({
        currentPassword: 'CurrentPass123',
        newPassword: 'NewPass1234',
      });
      expect(mockMutate).toHaveBeenCalled();
      expect(screen.getByText(/password changed successfully/i)).toBeInTheDocument();
    });
  });

  it('shows backend errors when the current password is wrong', async () => {
    vi.spyOn(instituteApi, 'changePassword').mockRejectedValueOnce(
      new ApiError('Current password is incorrect', 400),
    );

    render(<InstituteAccountPage />);

    fillPasswords('NewPass1234');
    fireEvent.click(screen.getByRole('button', { name: /update password/i }));

    await waitFor(() => {
      expect(screen.getByText('Current password is incorrect')).toBeInTheDocument();
    });
  });
});
