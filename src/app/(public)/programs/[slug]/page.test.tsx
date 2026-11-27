import { render, screen } from '@testing-library/react';
import { notFound } from 'next/navigation';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchPublicProgramBySlug, fetchPublicProgramsCached } from '@/lib/api/public-programs.server';
import type { PublicProgram } from '@/types/program';
import { generateMetadata, ProgramPageContent } from './page';

vi.mock('@/lib/api/public-programs.server', () => ({
  fetchPublicProgramBySlug: vi.fn(),
  fetchPublicProgramsCached: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  notFound: vi.fn(() => {
    throw new Error('NEXT_HTTP_ERROR_FALLBACK;404');
  }),
}));

const fetchBySlugMock = vi.mocked(fetchPublicProgramBySlug);
const fetchProgramsMock = vi.mocked(fetchPublicProgramsCached);
const notFoundMock = vi.mocked(notFound);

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

function params(slug: string) {
  return Promise.resolve({ slug });
}

describe('public program detail page', () => {
  beforeEach(() => {
    fetchBySlugMock.mockReset();
    fetchProgramsMock.mockReset();
    notFoundMock.mockClear();
    fetchProgramsMock.mockResolvedValue([program]);
  });

  it('renders a backend program', async () => {
    fetchBySlugMock.mockResolvedValue(program);

    render(await ProgramPageContent({ params: params('leadership-lab') }));

    expect(screen.getByRole('heading', { level: 1, name: 'Leadership Lab' })).toBeVisible();
    expect(screen.getByText('Open Enrollment')).toBeInTheDocument();
    expect(screen.getByText('14 Dec 2026')).toBeInTheDocument();
  });

  it('returns 404 for unknown slugs', async () => {
    fetchBySlugMock.mockResolvedValue(null);

    await expect(ProgramPageContent({ params: params('missing') })).rejects.toThrow(
      'NEXT_HTTP_ERROR_FALLBACK;404',
    );
    expect(notFoundMock).toHaveBeenCalledTimes(1);
  });

  it('generates metadata for found and missing programs', async () => {
    fetchBySlugMock.mockResolvedValueOnce(program);
    const metadata = await generateMetadata({ params: params('leadership-lab') });
    expect(metadata.title).toBe('Leadership Lab');

    fetchBySlugMock.mockResolvedValueOnce(null);
    const missing = await generateMetadata({ params: params('missing') });
    expect(missing.title).toBe('Program not found');
  });
});
