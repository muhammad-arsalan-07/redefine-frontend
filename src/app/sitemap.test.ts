import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchPublicProgramSlugs } from '@/lib/api/public-programs.server';
import sitemap from './sitemap';

vi.mock('@/lib/api/public-programs.server', () => ({
  fetchPublicProgramSlugs: vi.fn(),
}));

const fetchSlugsMock = vi.mocked(fetchPublicProgramSlugs);

describe('sitemap', () => {
  beforeEach(() => {
    fetchSlugsMock.mockReset();
  });

  it('includes dynamic program slugs', async () => {
    fetchSlugsMock.mockResolvedValue(['dynamic-leadership-lab', 'ai-finance']);

    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(urls).toContain('http://localhost:3000/programs/dynamic-leadership-lab');
    expect(urls).toContain('http://localhost:3000/programs/ai-finance');
  });

  it('includes the indexable calendar route', async () => {
    fetchSlugsMock.mockResolvedValue([]);

    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(urls).toContain('http://localhost:3000/calendar');
  });

  it('falls back to static routes when slug fetch fails', async () => {
    fetchSlugsMock.mockRejectedValue(new Error('offline'));

    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(urls).toContain('http://localhost:3000/');
    expect(urls).toContain('http://localhost:3000/programs');
    expect(urls.some((url) => url.startsWith('http://localhost:3000/programs/'))).toBe(false);
  });
});
