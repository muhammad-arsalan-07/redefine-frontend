import { afterEach, describe, expect, it, vi } from 'vitest';
import { getVisibleStats, siteStats } from './site-stats';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('homepage statistics', () => {
  it('stores only static non-program owner-supplied figures', () => {
    expect(siteStats.map((stat) => stat.id)).toEqual(['experts', 'cities']);
  });

  it('marks every statistic as client-confirmed', () => {
    expect(siteStats.every((stat) => stat.status === 'client-confirmed')).toBe(true);
  });

  it.each(['false', 'true'])(
    'returns visible static stats when NEXT_PUBLIC_SHOW_PLACEHOLDERS=%s',
    (flag) => {
      vi.stubEnv('NEXT_PUBLIC_SHOW_PLACEHOLDERS', flag);
      expect(getVisibleStats().map((stat) => stat.id)).toEqual(['experts', 'cities']);
    },
  );
});
