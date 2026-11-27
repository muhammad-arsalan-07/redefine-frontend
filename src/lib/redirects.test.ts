import { describe, expect, it } from 'vitest';
import nextConfig from '../../next.config';

describe('next.config redirects', () => {
  it('does not keep the deprecated business registration alias', () => {
    const redirects = nextConfig.redirects?.() ?? [];

    expect(redirects).toEqual([]);
    expect(redirects).not.toContainEqual(
      expect.objectContaining({ source: '/register/business' }),
    );
  });
});
