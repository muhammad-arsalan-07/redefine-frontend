import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  fetchPublicProgramBySlug,
  fetchPublicProgramSlugs,
  fetchPublicPrograms,
} from './public-programs.server';

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
}));

const validProgram = {
  id: 'p1',
  slug: 'leadership-lab',
  title: 'Leadership Lab',
  description: 'desc',
  shortDescription: 'short',
  category: { id: 'c1', name: 'Open Enrollment', slug: 'open-enrollment' },
  location: { id: 'l1', name: 'Karachi', slug: 'karachi' },
  imageUrl: null,
};

describe('public programs server api', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns program by slug when payload is valid', async () => {
    vi.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ success: true, data: validProgram }),
    } as Response);

    await expect(fetchPublicProgramBySlug('leadership-lab')).resolves.toEqual(validProgram);
  });

  it('returns null on invalid/failed slug fetch', async () => {
    vi.spyOn(global, 'fetch').mockRejectedValueOnce(new Error('offline'));
    await expect(fetchPublicProgramBySlug('missing')).resolves.toBeNull();
  });

  it('returns slugs and programs safely', async () => {
    vi.spyOn(global, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ success: true, data: [validProgram, { bad: true }] }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        headers: new Headers({ 'content-type': 'application/json' }),
        json: async () => ({ success: true, data: [validProgram] }),
      } as Response);

    await expect(fetchPublicProgramSlugs()).resolves.toEqual(['leadership-lab']);
    await expect(fetchPublicPrograms()).resolves.toEqual([validProgram]);
  });
});
