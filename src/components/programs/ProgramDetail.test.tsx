import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProgramDetail } from './ProgramDetail';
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
  imageUrl: '/images/programs/fallback.webp',
};

describe('ProgramDetail', () => {
  it('renders backend program details', () => {
    render(<ProgramDetail program={program} />);

    expect(screen.getByRole('heading', { level: 1, name: 'Leadership Lab' })).toBeInTheDocument();
    expect(screen.getByText('Open Enrollment')).toBeInTheDocument();
    expect(screen.getByText('Karachi')).toBeInTheDocument();
    expect(screen.getByText('14 Dec 2026')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Enquire now' })).toHaveAttribute(
      'href',
      '/contact?program=leadership-lab',
    );
  });
});
