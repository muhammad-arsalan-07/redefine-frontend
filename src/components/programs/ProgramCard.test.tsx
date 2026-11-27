import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProgramCard } from './ProgramCard';
import type { PublicProgram } from '@/types/program';

const program: PublicProgram = {
  id: 'p1',
  slug: 'leadership-lab',
  title: 'Leadership Lab',
  description: 'Leadership development.',
  shortDescription: 'Lead better.',
  category: { id: 'c1', name: 'Open Enrollment', slug: 'open-enrollment' },
  location: { id: 'l1', name: 'Karachi', slug: 'karachi' },
  startDate: '2026-12-14',
  startTime: '09:30',
  totalSeats: 24,
  totalDays: 2,
  price: 18500,
  currency: 'PKR',
  imageUrl: null,
};

describe('ProgramCard', () => {
  it('renders program details and fallback image', () => {
    render(<ProgramCard program={program} />);

    expect(screen.getByRole('heading', { name: 'Leadership Lab' })).toBeInTheDocument();
    expect(screen.getByText('Open Enrollment')).toBeInTheDocument();
    expect(screen.getAllByText('Karachi').length).toBeGreaterThan(0);
    expect(screen.getByRole('img', { name: 'Leadership Lab' })).toHaveAttribute(
      'src',
      expect.stringContaining('fallback.webp'),
    );
    expect(screen.getByRole('link', { name: 'Leadership Lab' })).toHaveAttribute(
      'href',
      '/programs/leadership-lab',
    );
  });

  it('renders provided image url', () => {
    render(<ProgramCard program={{ ...program, imageUrl: '/images/programs/fallback.webp' }} />);
    expect(screen.getByRole('img', { name: 'Leadership Lab' })).toHaveAttribute(
      'src',
      expect.stringContaining('fallback.webp'),
    );
  });
});
