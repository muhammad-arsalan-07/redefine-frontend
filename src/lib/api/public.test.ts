import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchPublicProgramFilterOptions, fetchPublicPrograms, submitContact } from './public';
import { api } from './client';

vi.mock('./client', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

const getMock = vi.mocked(api.get);
const postMock = vi.mocked(api.post);

describe('public api', () => {
  beforeEach(() => {
    getMock.mockReset();
    postMock.mockReset();
  });

  it('filters invalid public programs', async () => {
    getMock.mockResolvedValueOnce([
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
      { bad: true },
    ]);

    await expect(fetchPublicPrograms()).resolves.toHaveLength(1);
  });

  it('returns normalized filter options', async () => {
    getMock.mockResolvedValueOnce({
      categories: [{ id: 'c1', name: 'Open Enrollment', slug: 'open-enrollment' }, { bad: true }],
      locations: [{ id: 'l1', name: 'Karachi', slug: 'karachi' }],
    });

    await expect(fetchPublicProgramFilterOptions()).resolves.toEqual({
      categories: [{ id: 'c1', name: 'Open Enrollment', slug: 'open-enrollment' }],
      locations: [{ id: 'l1', name: 'Karachi', slug: 'karachi' }],
    });
  });

  it('submits contact form', async () => {
    postMock.mockResolvedValueOnce({ id: '1', message: 'ok' });
    await expect(
      submitContact({
        name: 'A',
        email: 'a@b.com',
        phone: '',
        subject: 'S',
        message: 'M',
        consentAccepted: true,
        website: '',
      } as never),
    ).resolves.toEqual({ id: '1', message: 'ok' });
  });
});
