import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { InstituteShell } from './InstituteShell';
import * as instituteSessionHook from '@/hooks/useInstituteSession';
import { ApiError } from '@/lib/api/errors';
import type { InstituteUser } from '@/types/institute';

const mockReplace = vi.fn();
let mockPathname = '/institute';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    replace: mockReplace,
    push: vi.fn(),
  }),
  usePathname: () => mockPathname,
}));

const institute: InstituteUser = {
  id: 'ins-001',
  companyName: 'Example Institute',
  email: 'institute@example.com',
  status: 'approved',
  mustChangePassword: false,
};

function mockSession(overrides: Partial<InstituteUser> | null = institute) {
  vi.spyOn(instituteSessionHook, 'useInstituteSession').mockReturnValue({
    institute: overrides === null ? null : { ...institute, ...overrides },
    error: undefined,
    isLoading: false,
    isValidating: false,
    isUnauthorized: false,
    mutate: vi.fn(),
    logout: vi.fn().mockResolvedValue({ loggedOut: true }),
  });
}

describe('InstituteShell', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPathname = '/institute';
  });

  it('redirects to /institute/login on a 401 session', () => {
    vi.spyOn(instituteSessionHook, 'useInstituteSession').mockReturnValue({
      institute: null,
      isLoading: false,
      isValidating: false,
      isUnauthorized: true,
      error: new ApiError('Unauthorized', 401),
      mutate: vi.fn(),
      logout: vi.fn(),
    });

    render(
      <InstituteShell>
        <div>Protected Content</div>
      </InstituteShell>,
    );

    expect(mockReplace).toHaveBeenCalledWith('/institute/login');
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('renders the institute name, navigation and protected children', () => {
    mockSession();

    render(
      <InstituteShell>
        <div>Protected Content</div>
      </InstituteShell>,
    );

    expect(screen.getAllByText('Example Institute').length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: 'Dashboard' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: 'Programs' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: 'Account' }).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /log out/i })).toBeInTheDocument();
    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it.each([
    ['/institute', 'Dashboard'],
    ['/institute/', 'Dashboard'],
    ['/institute?tab=overview', 'Dashboard'],
    ['/institute/programs', 'Programs'],
    ['/institute/programs/new', 'Programs'],
    ['/institute/programs/123', 'Programs'],
    ['/institute/account', 'Account'],
  ])('marks only the current tab as active on %s', (pathname, expectedLabel) => {
    mockPathname = pathname;
    mockSession();

    render(
      <InstituteShell>
        <div>Protected Content</div>
      </InstituteShell>,
    );

    for (const nav of screen.getAllByRole('navigation', { name: 'Institute navigation' })) {
      const links = within(nav).getAllByRole('link');
      const currentLinks = links.filter((link) => link.getAttribute('aria-current') === 'page');
      const styledLinks = links.filter((link) => link.className.includes('border-gold-500'));

      expect(currentLinks).toHaveLength(1);
      expect(currentLinks[0]).toHaveTextContent(expectedLabel);
      expect(styledLinks).toHaveLength(1);
      expect(styledLinks[0]).toBe(currentLinks[0]);
    }
  });

  it('forces a password change when mustChangePassword is true', () => {
    mockSession({ mustChangePassword: true });

    render(
      <InstituteShell>
        <div>Protected Content</div>
      </InstituteShell>,
    );

    expect(mockReplace).toHaveBeenCalledWith('/institute/account');
  });

  it('does not redirect when already on the account page', () => {
    mockPathname = '/institute/account';
    mockSession({ mustChangePassword: true });

    render(
      <InstituteShell>
        <div>Protected Content</div>
      </InstituteShell>,
    );

    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('logs out and returns to the institute login page', async () => {
    mockSession();

    render(
      <InstituteShell>
        <div>Protected Content</div>
      </InstituteShell>,
    );

    fireEvent.click(screen.getByRole('button', { name: /log out/i }));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/institute/login');
    });
  });

  it('shows a loading placeholder while the session is verified', () => {
    vi.spyOn(instituteSessionHook, 'useInstituteSession').mockReturnValue({
      institute: null,
      isLoading: true,
      isValidating: true,
      isUnauthorized: false,
      error: undefined,
      mutate: vi.fn(),
      logout: vi.fn(),
    });

    render(
      <InstituteShell>
        <div>Protected Content</div>
      </InstituteShell>,
    );

    expect(screen.getByText(/checking institute session/i)).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });
});
