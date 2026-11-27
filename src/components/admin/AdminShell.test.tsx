import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminShell } from './AdminShell';
import * as adminSessionHook from '@/hooks/useAdminSession';
import { ApiError } from '@/lib/api/errors';

const mockReplace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: mockReplace,
    push: vi.fn(),
  }),
  usePathname: () => '/admin',
}));

describe('AdminShell', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('redirects to /admin/login when session returns 401 unauthorized', () => {
    vi.spyOn(adminSessionHook, 'useAdminSession').mockReturnValue({
      admin: null,
      isLoading: false,
      isValidating: false,
      isUnauthorized: true,
      error: new ApiError('Unauthorized', 401),
      mutate: vi.fn(),
      logout: vi.fn(),
    });

    render(
      <AdminShell>
        <div>Protected Content</div>
      </AdminShell>,
    );

    expect(mockReplace).toHaveBeenCalledWith('/admin/login');
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('renders loading placeholder while session is verifying', () => {
    vi.spyOn(adminSessionHook, 'useAdminSession').mockReturnValue({
      admin: null,
      isLoading: true,
      isValidating: true,
      isUnauthorized: false,
      error: undefined,
      mutate: vi.fn(),
      logout: vi.fn(),
    });

    render(
      <AdminShell>
        <div>Protected Content</div>
      </AdminShell>,
    );

    expect(screen.getByText(/checking admin authentication/i)).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('renders sidebar, topbar with admin name, and protected children when authenticated', () => {
    vi.spyOn(adminSessionHook, 'useAdminSession').mockReturnValue({
      admin: {
        id: 'adm-001',
        name: 'Mehnaz Majeed',
        email: 'mehnaz@redefine.example',
      },
      isLoading: false,
      isValidating: false,
      isUnauthorized: false,
      error: undefined,
      mutate: vi.fn(),
      logout: vi.fn(),
    });

    render(
      <AdminShell>
        <div>Protected Panel Content</div>
      </AdminShell>,
    );

    expect(screen.getByText('Protected Panel Content')).toBeInTheDocument();
    expect(screen.getByText('Mehnaz Majeed')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /log out/i })).toBeInTheDocument();
  });
});
