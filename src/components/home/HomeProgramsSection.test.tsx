import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { SWRConfig } from 'swr';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchPublicProgramFilterOptions, fetchPublicPrograms } from '@/lib/api/public';
import { HomeProgramsSection } from './HomeProgramsSection';

vi.mock('@/lib/api/public', () => ({
  fetchPublicPrograms: vi.fn(),
  fetchPublicProgramFilterOptions: vi.fn(),
}));

const programsMock = vi.mocked(fetchPublicPrograms);
const optionsMock = vi.mocked(fetchPublicProgramFilterOptions);

function wrapper({ children }: { children: ReactNode }) {
  return <SWRConfig value={{ provider: () => new Map() }}>{children}</SWRConfig>;
}

describe('HomeProgramsSection', () => {
  beforeEach(() => {
    programsMock.mockReset();
    optionsMock.mockReset();
  });

  it('renders backend programs', async () => {
    programsMock.mockResolvedValueOnce([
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
    ]);
    optionsMock.mockResolvedValueOnce({ categories: [], locations: [] });

    render(<HomeProgramsSection />, { wrapper });
    expect(await screen.findByRole('heading', { name: 'Leadership Lab' })).toBeInTheDocument();
  });

  it('shows error and retry', async () => {
    programsMock.mockRejectedValueOnce(new Error('offline'));
    optionsMock.mockResolvedValueOnce({ categories: [], locations: [] });
    render(<HomeProgramsSection />, { wrapper });
    expect(await screen.findByText('Unable to load programs')).toBeInTheDocument();
  });

  it('shows empty state', async () => {
    programsMock.mockResolvedValueOnce([]);
    optionsMock.mockResolvedValueOnce({ categories: [], locations: [] });
    render(<HomeProgramsSection />, { wrapper });
    expect(await screen.findByText('No programs available yet.')).toBeInTheDocument();
  });
});
