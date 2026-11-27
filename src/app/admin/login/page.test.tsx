import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminLoginPage from './page';
import * as adminApi from '@/lib/api/admin';
import * as adminSessionHook from '@/hooks/useAdminSession';
import { ApiError } from '@/lib/api/errors';

const mockReplace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: mockReplace,
    push: vi.fn(),
  }),
  usePathname: () => '/admin/login',
}));

vi.mock('swr', () => ({
  default: vi.fn(),
  mutate: vi.fn(),
}));

describe('AdminLoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(adminSessionHook, 'useAdminSession').mockReturnValue({
      admin: null,
      isLoading: false,
      isValidating: false,
      isUnauthorized: false,
      error: undefined,
      mutate: vi.fn(),
      logout: vi.fn(),
    });
  });

  it('renders login form with email and password inputs', () => {
    render(<AdminLoginPage />);

    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('validates empty inputs and invalid email on submission', async () => {
    render(<AdminLoginPage />);

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText(/please enter a valid e-mail address/i)).toBeInTheDocument();
      expect(screen.getByText(/please enter your password/i)).toBeInTheDocument();
    });
  });

  it('displays generic error on 401 invalid credentials', async () => {
    vi.spyOn(adminApi, 'login').mockRejectedValueOnce(
      new ApiError('Invalid email or password', 401),
    );

    render(<AdminLoginPage />);

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'admin@redefine.example' },
    });
    fireEvent.change(screen.getByLabelText(/^password/i), {
      target: { value: 'WrongPassword123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Invalid email or password.')).toBeInTheDocument();
    });
  });

  it('displays server lockout message on 401 locked account', async () => {
    vi.spyOn(adminApi, 'login').mockRejectedValueOnce(
      new ApiError('Account temporarily locked. Try again later.', 401),
    );

    render(<AdminLoginPage />);

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'admin@redefine.example' },
    });
    fireEvent.change(screen.getByLabelText(/^password/i), {
      target: { value: 'WrongPassword123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(
        screen.getByText('Account temporarily locked. Try again later.'),
      ).toBeInTheDocument();
    });
  });

  it('displays rate limit throttle message on 429 response', async () => {
    vi.spyOn(adminApi, 'login').mockRejectedValueOnce(
      new ApiError('ThrottlerException: Too Many Requests', 429),
    );

    render(<AdminLoginPage />);

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'admin@redefine.example' },
    });
    fireEvent.change(screen.getByLabelText(/^password/i), {
      target: { value: 'Password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(
        screen.getByText('Too many login attempts. Please try again later.'),
      ).toBeInTheDocument();
    });
  });

  it('redirects to /admin on successful login', async () => {
    vi.spyOn(adminApi, 'login').mockResolvedValueOnce({
      admin: {
        id: 'adm-001',
        name: 'Mehnaz Majeed',
        email: 'admin@redefine.example',
      },
    });

    render(<AdminLoginPage />);

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: 'admin@redefine.example' },
    });
    fireEvent.change(screen.getByLabelText(/^password/i), {
      target: { value: 'ValidPassword123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/admin');
    });
  });
});
