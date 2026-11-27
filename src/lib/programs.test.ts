import { describe, expect, it } from 'vitest';
import {
  filterPrograms,
  formatProgramDate,
  formatProgramPrice,
  formatProgramTime,
  getProgramImageUrl,
  getRelatedPrograms,
  isPublicProgram,
} from '@/lib/programs';
import type { PublicProgram } from '@/types/program';

const programs: PublicProgram[] = [
  {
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
    imageUrl: '/images/programs/fallback.webp',
  },
  {
    id: 'p2',
    slug: 'ai-finance',
    title: 'AI for Finance',
    description: 'AI workflows for finance teams.',
    shortDescription: 'Finance AI.',
    category: { id: 'c2', name: 'AI & Digital Future', slug: 'ai-digital-future' },
    location: { id: 'l2', name: 'Lahore', slug: 'lahore' },
    imageUrl: null,
  },
  {
    id: 'p3',
    slug: 'leadership-advanced',
    title: 'Advanced Leadership',
    description: 'Advanced leadership practice.',
    shortDescription: 'Go deeper.',
    category: { id: 'c1', name: 'Open Enrollment', slug: 'open-enrollment' },
    location: { id: 'l1', name: 'Karachi', slug: 'karachi' },
    imageUrl: null,
  },
];

describe('programs lib', () => {
  it('validates public program payloads', () => {
    expect(isPublicProgram(programs[0])).toBe(true);
    expect(isPublicProgram({ ...programs[0], category: 'open-enrollment' })).toBe(false);
    expect(isPublicProgram({ ...programs[0], imageUrl: 123 })).toBe(false);
    expect(isPublicProgram(null)).toBe(false);
  });

  it('filters by name, category and location using AND semantics', () => {
    // name only
    expect(filterPrograms(programs, { name: 'leadership' })).toHaveLength(2);
    // category only
    expect(filterPrograms(programs, { category: 'ai-digital-future' })).toHaveLength(1);
    // location only
    expect(filterPrograms(programs, { location: 'karachi' })).toHaveLength(2);
    // every pair
    expect(filterPrograms(programs, { name: 'leadership', category: 'open-enrollment' })).toHaveLength(
      2,
    );
    expect(filterPrograms(programs, { name: 'leadership', location: 'karachi' })).toHaveLength(2);
    expect(filterPrograms(programs, { category: 'open-enrollment', location: 'lahore' })).toEqual([]);
    // all three
    expect(
      filterPrograms(programs, {
        name: 'leadership',
        category: 'open-enrollment',
        location: 'karachi',
      }).map((p) => p.slug),
    ).toEqual(['leadership-lab', 'leadership-advanced']);
  });

  it('name filter is case-insensitive, trimmed, multi-term AND, and title-only', () => {
    expect(filterPrograms(programs, { name: '  LEADERSHIP   advanced  ' })).toHaveLength(1);
    expect(filterPrograms(programs, { name: 'finance ai' }).map((p) => p.slug)).toEqual([
      'ai-finance',
    ]);
    // "finance" appears in description of p2 but name filter should match title only
    expect(filterPrograms(programs, { name: 'workflows' })).toHaveLength(0);
  });

  it('returns empty result for no matches', () => {
    expect(filterPrograms(programs, { name: 'nonexistent' })).toEqual([]);
  });

  it('formats date, time and price', () => {
    expect(formatProgramDate('2026-12-14')).toBe('14 Dec 2026');
    expect(formatProgramTime('09:30')).toBe('9:30 AM');
    expect(formatProgramTime('17:00')).toBe('5:00 PM');
    expect(formatProgramPrice(18500, 'PKR')).toBe('PKR 18,500');
  });

  it('uses fallback image when imageUrl is missing', () => {
    expect(getProgramImageUrl(programs[0]!)).toBe('/images/programs/fallback.webp');
    expect(getProgramImageUrl(programs[1]!)).toBe('/images/programs/fallback.webp');
  });

  it('returns related programs from same category excluding current', () => {
    expect(getRelatedPrograms(programs, 'leadership-lab').map((p) => p.slug)).toEqual([
      'leadership-advanced',
    ]);
  });
});
