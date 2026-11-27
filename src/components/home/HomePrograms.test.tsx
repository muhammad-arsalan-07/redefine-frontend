import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PublicProgram, PublicProgramFilterOptions } from '@/types/program';
import { HomePrograms } from './HomePrograms';

const programs: PublicProgram[] = [
  {
    id: 'p1',
    slug: 'leadership-lab',
    title: 'Leadership Lab',
    description: 'desc',
    shortDescription: 'short',
    category: { id: 'c1', name: 'Open Enrollment', slug: 'open-enrollment' },
    location: { id: 'l1', name: 'Karachi', slug: 'karachi' },
    imageUrl: null,
  },
  {
    id: 'p2',
    slug: 'ai-finance',
    title: 'AI for Finance',
    description: 'desc',
    shortDescription: 'short',
    category: { id: 'c2', name: 'AI & Digital Future', slug: 'ai-digital-future' },
    location: { id: 'l2', name: 'Lahore', slug: 'lahore' },
    imageUrl: null,
  },
];

const filterOptions: PublicProgramFilterOptions = {
  categories: [
    { id: 'c1', name: 'Open Enrollment', slug: 'open-enrollment' },
    { id: 'c2', name: 'AI & Digital Future', slug: 'ai-digital-future' },
  ],
  locations: [
    { id: 'l1', name: 'Karachi', slug: 'karachi' },
    { id: 'l2', name: 'Lahore', slug: 'lahore' },
  ],
};

describe('HomePrograms', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders and filters by name, category and location', () => {
    render(<HomePrograms programs={programs} filterOptions={filterOptions} />);
    expect(screen.getByText('Showing 2 of 2 programs')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Program name'), { target: { value: 'leadership' } });
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.getByText('Showing 1 of 2 programs')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.getByText('Showing 2 of 2 programs')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'ai-digital-future' } });
    expect(screen.getByText('Showing 1 of 2 programs')).toBeInTheDocument();
  });

  it('combines filters with AND semantics and shows no-match clear state', () => {
    render(<HomePrograms programs={programs} filterOptions={filterOptions} />);

    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'open-enrollment' } });
    fireEvent.change(screen.getByLabelText('Location'), { target: { value: 'lahore' } });
    expect(screen.getByText('Showing 0 of 2 programs')).toBeInTheDocument();
    expect(screen.getByText('No programs match your filters')).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: 'Clear filters' })[0]!);
    expect(screen.getByText('Showing 2 of 2 programs')).toBeInTheDocument();
  });

  it('exposes accessible labels and live result count', () => {
    render(<HomePrograms programs={programs} filterOptions={filterOptions} />);
    expect(screen.getByLabelText('Program name')).toBeInTheDocument();
    expect(screen.getByLabelText('Category')).toBeInTheDocument();
    expect(screen.getByLabelText('Location')).toBeInTheDocument();
    expect(screen.getByText('Showing 2 of 2 programs')).toHaveAttribute('aria-live', 'polite');
  });
});
