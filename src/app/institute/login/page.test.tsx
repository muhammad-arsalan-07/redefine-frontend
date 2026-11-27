import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import InstituteLoginLayout from './layout';
import InstituteLoginPage from './page';
import * as instituteApi from '@/lib/api/institute';
import { INSTITUTE_LOGIN_ERRORS } from '@/lib/api/institute';
import * as instituteSessionHook from '@/hooks/useInstituteSession';
import { ApiError } from '@/lib/api/errors';
import type { InstituteUser } from '@/types/institute';

const mockReplace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: mockReplace,
    push: vi.fn(),
  }),
  usePathname: () => '/institute/login',
}));

vi.mock('swr', () => ({
  default: vi.fn(),
  mutate: vi.fn(),
}));

vi.mock('@/components/layout/Navbar', () => ({
  Navbar: () => <header aria-label="Public navigation" />,
}));

vi.mock('@/components/layout/Footer', () => ({
  Footer: () => <footer aria-label="Public footer" />,
}));

const approvedInstitute: InstituteUser = {
  id: 'ins-001',
  companyName: 'Example Institute',
  email: 'institute@example.com',
  status: 'approved',
  mustChangePassword: false,
};

function mockSession(institute: InstituteUser | null = null) {
  vi.spyOn(instituteSessionHook, 'useInstituteSession').mockReturnValue({
    institute,
    error: undefined,
    isLoading: false,
    isValidating: false,
    isUnauthorized: false,
    mutate: vi.fn(),
    logout: vi.fn(),
  });
}

function submitCredentials() {
  fireEvent.change(screen.getByLabelText(/email address/i), {
    target: { value: 'institute@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/^password/i), {
    target: { value: 'Password123' },
  });
  fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
}

describe('InstituteLoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(instituteApi, 'login').mockResolvedValue({ institute: approvedInstitute });
    mockSession();
  });

  it('renders the design-system email and password form', () => {
    render(<InstituteLoginPage />);

    expect(screen.getByText('INSTITUTE PORTAL')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Institute Login' })).toBeInTheDocument();
    expect(screen.getByText('Sign in to access your institute portal.')).toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('institute@your-domain.example')).toBeInTheDocument();
    expect(screen.getByLabelText(/^password/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••••••')).toBeInTheDocument();
    const submit = screen.getByRole('button', { name: /sign in/i });
    expect(submit).toBeInTheDocument();
    expect(submit).toHaveClass('bg-gold-500', 'text-navy-900', 'h-14', 'w-full');
  });

  it('renders the form inside the shared public layout', () => {
    render(
      <InstituteLoginLayout>
        <InstituteLoginPage />
      </InstituteLoginLayout>,
    );

    expect(screen.getByRole('link', { name: /skip to content/i })).toHaveAttribute(
      'href',
      '#main',
    );
    expect(screen.getByRole('banner', { name: /public navigation/i })).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo', { name: /public footer/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Institute Login' })).toBeInTheDocument();
  });

  it('toggles password visibility', () => {
    render(<InstituteLoginPage />);

    const password = screen.getByLabelText(/^password/i);
    expect(password).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', { name: /show password/i }));
    expect(password).toHaveAttribute('type', 'text');

    fireEvent.click(screen.getByRole('button', { name: /hide password/i }));
    expect(password).toHaveAttribute('type', 'password');
  });

  it('validates empty inputs before submitting', async () => {
    render(<InstituteLoginPage />);

    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText(/please enter a valid e-mail address/i)).toBeInTheDocument();
      expect(screen.getByText(/please enter your password/i)).toBeInTheDocument();
    });
    expect(instituteApi.login).not.toHaveBeenCalled();
  });

  it('shows the generic message for invalid credentials', async () => {
    vi.spyOn(instituteApi, 'login').mockRejectedValueOnce(
      new ApiError(INSTITUTE_LOGIN_ERRORS.generic, 401),
    );

    render(<InstituteLoginPage />);
    submitCredentials();

    await waitFor(() => {
      expect(screen.getByText(INSTITUTE_LOGIN_ERRORS.generic)).toBeInTheDocument();
    });
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('shows the backend lockout message for a locked account', async () => {
    vi.spyOn(instituteApi, 'login').mockRejectedValueOnce(
      new ApiError(INSTITUTE_LOGIN_ERRORS.locked, 401),
    );

    render(<InstituteLoginPage />);
    submitCredentials();

    await waitFor(() => {
      expect(screen.getByText(INSTITUTE_LOGIN_ERRORS.locked)).toBeInTheDocument();
    });
  });

  it.each([
    ['pending', INSTITUTE_LOGIN_ERRORS.pending],
    ['not approved', INSTITUTE_LOGIN_ERRORS.notApproved],
    ['suspended', INSTITUTE_LOGIN_ERRORS.suspended],
  ])('shows the 403 message for a %s institute', async (_label, message) => {
    vi.spyOn(instituteApi, 'login').mockRejectedValueOnce(new ApiError(message, 403));

    render(<InstituteLoginPage />);
    submitCredentials();

    await waitFor(() => {
      expect(screen.getByText(message)).toBeInTheDocument();
    });
  });

  it('shows the rate limit message on a 429 response', async () => {
    vi.spyOn(instituteApi, 'login').mockRejectedValueOnce(
      new ApiError('Too many requests', 429),
    );

    render(<InstituteLoginPage />);
    submitCredentials();

    await waitFor(() => {
      expect(
        screen.getByText('Too many login attempts. Please try again later.'),
      ).toBeInTheDocument();
    });
  });

  it('redirects an approved institute to the dashboard', async () => {
    vi.spyOn(instituteApi, 'login').mockResolvedValueOnce({ institute: approvedInstitute });

    render(<InstituteLoginPage />);
    submitCredentials();

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/institute');
    });
  });

  it('redirects to the account page when a password change is required', async () => {
    vi.spyOn(instituteApi, 'login').mockResolvedValueOnce({
      institute: { ...approvedInstitute, mustChangePassword: true },
    });

    render(<InstituteLoginPage />);
    submitCredentials();

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/institute/account');
    });
  });

  it('redirects an already authenticated institute away from login', () => {
    mockSession(approvedInstitute);

    render(<InstituteLoginPage />);

    expect(mockReplace).toHaveBeenCalledWith('/institute');
  });
});
