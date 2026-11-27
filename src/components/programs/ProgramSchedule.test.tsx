import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProgramSchedule } from './ProgramSchedule';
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

describe('ProgramSchedule', () => {
  it('renders available schedule fields', () => {
    render(<ProgramSchedule program={program} showHeading />);
    expect(screen.getByText('Program schedule')).toBeInTheDocument();
    expect(screen.getByText('14 Dec 2026')).toBeInTheDocument();
    expect(screen.getByText('9:30 AM')).toBeInTheDocument();
    expect(screen.getByText('Karachi')).toBeInTheDocument();
    expect(screen.getByText('24')).toBeInTheDocument();
    expect(screen.getByText('2 days')).toBeInTheDocument();
    expect(screen.getByText('PKR 18,500')).toBeInTheDocument();
  });
});
