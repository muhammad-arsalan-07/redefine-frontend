import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
}));

describe('public Institute Login link', () => {
  it('appears in the header actions without a Register dropdown', () => {
    render(<Navbar />);

    expect(screen.getByRole('link', { name: 'Institute Login' })).toHaveAttribute(
      'href',
      '/institute/login',
    );
    expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
  });

  it('appears in the footer', async () => {
    render(await Footer());

    expect(screen.getByRole('link', { name: 'Institute Login' })).toHaveAttribute(
      'href',
      '/institute/login',
    );
  });
});
