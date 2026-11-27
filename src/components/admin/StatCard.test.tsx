import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Users } from 'lucide-react';
import { StatCard } from './StatCard';

describe('StatCard', () => {
  const defaultProps = {
    title: 'Trainer Applications',
    total: 42,
    icon: Users,
    href: '/admin/trainers',
    breakdown: [
      { label: 'Pending', count: 12, status: 'pending' },
      { label: 'Contacted', count: 15, status: 'contacted' },
      { label: 'Approved', count: 10, status: 'approved' },
      { label: 'Rejected', count: 5, status: 'rejected' },
    ],
  };

  it('renders title, total count, link and status breakdown', () => {
    render(<StatCard {...defaultProps} />);

    expect(screen.getByText('Trainer Applications')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();

    const link = screen.getByRole('link', { name: /view all trainer applications/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/admin/trainers');

    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
    expect(screen.getByText('15')).toBeInTheDocument();
    expect(screen.getByText('Contacted')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('Approved')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('Rejected')).toBeInTheDocument();
  });
});
