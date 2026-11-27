import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { metadata as instituteMetadata } from '@/app/institute/layout';
import robots from '@/app/robots';
import sitemap from '@/app/sitemap';
import { registerLinks } from '@/data/navigation';
import nextConfig from '../../next.config';

vi.mock('next/cache', () => ({
  cacheLife: vi.fn(),
}));

describe('institute portal SEO and public links', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new Error('backend unavailable in unit tests')),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });
  it('sets noindex metadata on institute routes', () => {
    expect(instituteMetadata.robots).toMatchObject({ index: false, follow: false });
  });

  it('sets the X-Robots-Tag header for institute routes', () => {
    const configuredHeaders = typeof nextConfig.headers === 'function' ? nextConfig.headers() : [];

    expect(configuredHeaders).toEqual(
      expect.arrayContaining([
        {
          source: '/institute/:path*',
          headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
        },
      ]),
    );
  });

  it('does not add institute routes to sitemap or robots', async () => {
    const paths = (await sitemap()).map((entry) => new URL(entry.url).pathname);

    expect(paths.some((path) => path === '/institute' || path.startsWith('/institute/'))).toBe(
      false,
    );
    expect(JSON.stringify(robots())).not.toContain('/institute');
  });

  it('exposes an Institute Login link without exposing an admin link', () => {
    expect(registerLinks).toContainEqual({
      label: 'Institute Login',
      href: '/institute/login',
    });
    expect(registerLinks.some((link) => link.href.startsWith('/admin'))).toBe(false);
  });

  it('never advertises an institute panel route in public navigation', () => {
    const instituteLinks = registerLinks.filter((link) =>
      link.href.startsWith('/institute'),
    );

    expect(instituteLinks).toEqual([
      { label: 'Institute Login', href: '/institute/login' },
    ]);
  });

  it('marks both hidden portals noindex in the response headers', () => {
    const configuredHeaders = typeof nextConfig.headers === 'function' ? nextConfig.headers() : [];

    for (const source of ['/admin/:path*', '/institute/:path*']) {
      expect(configuredHeaders).toEqual(
        expect.arrayContaining([
          {
            source,
            headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
          },
        ]),
      );
    }
  });
});
