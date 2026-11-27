import { fireEvent, render, screen, within } from '@testing-library/react';
import { usePathname } from 'next/navigation';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Navbar } from './Navbar';

vi.mock('next/navigation', () => ({
  usePathname: vi.fn(),
}));

const EXPECTED_LINKS = [
  ['Home', '/'],
  ['About', '/about'],
  ['Programs', '/programs'],
  ['Contact', '/contact'],
  ['Calendar', '/calendar'],
];

function linkPairs(nav: HTMLElement): Array<[string, string | null]> {
  return within(nav)
    .getAllByRole('link')
    .map((link) => [link.textContent?.trim() ?? '', link.getAttribute('href')]);
}

describe('Navbar', () => {
  beforeEach(() => {
    vi.mocked(usePathname).mockReturnValue('/');
  });

  it('renders only the five center links in the specified order', () => {
    render(<Navbar />);

    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    expect(linkPairs(nav)).toEqual(EXPECTED_LINKS);
    expect(within(nav).queryByRole('button', { name: /register/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
  });

  it('renders Institute Login before Register as button-styled links', () => {
    const { container } = render(<Navbar />);

    const login = screen.getByRole('link', { name: 'Institute Login' });
    const register = screen.getByRole('link', { name: 'Register' });

    expect(login).toHaveAttribute('href', '/institute/login');
    expect(register).toHaveAttribute('href', '/register/institute');
    expect(login.compareDocumentPosition(register) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(login).toHaveClass('border-2', 'border-navy-900', 'text-navy-900', 'h-12', 'rounded-xl');
    expect(register).toHaveClass('bg-gold-500', 'text-navy-900', 'h-12', 'rounded-xl');
    expect(register).not.toHaveClass('border-2');
    const adminHrefPrefix = '/' + 'admin';
    expect(container.querySelector(`a[href^="${adminHrefPrefix}"]`)).toBeNull();
  });

  it('marks only the current center link as active on /calendar', () => {
    vi.mocked(usePathname).mockReturnValue('/calendar');
    render(<Navbar />);

    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    const active = within(nav)
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page');

    expect(active).toHaveLength(1);
    expect(active[0]).toHaveAttribute('href', '/calendar');
  });

  it('keeps the mobile menu interaction and includes every link and action', () => {
    render(<Navbar />);

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    const menu = screen.getByRole('dialog', { name: 'Main menu' });
    const nav = within(menu).getByRole('navigation', { name: 'Mobile navigation' });

    expect(linkPairs(nav)).toEqual([
      ...EXPECTED_LINKS,
      ['Institute Login', '/institute/login'],
      ['Register', '/register/institute'],
    ]);
    expect(within(menu).queryByText('Get in Touch')).not.toBeInTheDocument();
    expect(within(menu).queryByRole('menuitem')).not.toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'Main menu' })).not.toBeInTheDocument();
  });
});
