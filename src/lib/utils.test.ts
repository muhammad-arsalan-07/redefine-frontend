import { describe, expect, it } from 'vitest';
import { cn, formatDate } from './utils';

describe('cn', () => {
  it('joins conditional class names', () => {
    expect(cn('px-2', false && 'hidden', undefined, 'text-sm')).toBe('px-2 text-sm');
  });

  it('resolves conflicting Tailwind utilities', () => {
    expect(cn('px-4 text-sm', 'px-6')).toBe('text-sm px-6');
  });
});

describe('formatDate', () => {
  it('formats a date with the default options', () => {
    expect(formatDate(new Date(2026, 10, 12))).toBe('12 Nov 2026');
  });

  it('returns an em dash for invalid values', () => {
    expect(formatDate('not-a-date')).toBe('—');
  });

  it('accepts custom Intl options', () => {
    expect(formatDate(new Date(2026, 10, 12), { month: 'long', year: 'numeric' })).toBe(
      'November 2026',
    );
  });
});
