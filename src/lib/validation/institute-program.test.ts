import { describe, expect, it } from 'vitest';
import type { InstituteProgram } from '@/types/institute';
import {
  buildInstituteProgramPayload,
  instituteProgramSchema,
  toInstituteProgramFormValues,
  type InstituteProgramFormValues,
} from './institute-program';

function futureDate(daysFromToday = 2): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysFromToday);
  return date.toISOString().slice(0, 10);
}

const validValues: InstituteProgramFormValues = {
  title: 'Leadership Essentials',
  categoryId: 'cat-open',
  description: 'A practical leadership program for emerging managers in growing teams.',
  startDate: futureDate(),
  startTime: '09:30',
  locationId: 'loc-lahore',
  totalSeats: 30,
  totalDays: 2,
  price: 15000,
};

describe('instituteProgramSchema', () => {
  it('accepts a valid program', () => {
    expect(instituteProgramSchema.safeParse(validValues).success).toBe(true);
  });

  it.each([
    ['title', ''],
    ['categoryId', ''],
    ['description', 'Too short'],
    ['startDate', '2000-01-01'],
    ['startTime', '9:30'],
    ['locationId', ''],
    ['totalSeats', 0],
    ['totalDays', 1.5],
    ['price', -1],
  ] as const)('rejects an invalid %s', (field, invalidValue) => {
    const result = instituteProgramSchema.safeParse({ ...validValues, [field]: invalidValue });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path[0] === field)).toBe(true);
    }
  });

  it('rejects impossible calendar dates', () => {
    const result = instituteProgramSchema.safeParse({ ...validValues, startDate: '2027-02-30' });

    expect(result.success).toBe(false);
  });

  it('rejects price above the backend maximum', () => {
    const result = instituteProgramSchema.safeParse({ ...validValues, price: 10000001 });

    expect(result.success).toBe(false);
  });

  it('accepts a zero price', () => {
    expect(instituteProgramSchema.safeParse({ ...validValues, price: 0 }).success).toBe(true);
  });
});

describe('buildInstituteProgramPayload', () => {
  it('sends only the nine editable fields with converted numbers', () => {
    const payload = buildInstituteProgramPayload({
      ...validValues,
      title: '  Leadership Essentials  ',
      totalSeats: 30,
      totalDays: 2,
      price: 15000.5,
    });

    expect(Object.keys(payload).sort()).toEqual(
      [
        'categoryId',
        'description',
        'locationId',
        'price',
        'startDate',
        'startTime',
        'title',
        'totalDays',
        'totalSeats',
      ].sort(),
    );
    expect(payload).toEqual({
      title: 'Leadership Essentials',
      categoryId: validValues.categoryId,
      description: validValues.description,
      startDate: validValues.startDate,
      startTime: validValues.startTime,
      locationId: validValues.locationId,
      totalSeats: 30,
      totalDays: 2,
      price: 15000.5,
    });
  });

  it('never forwards server-owned fields even if runtime values contain them', () => {
    const payload = buildInstituteProgramPayload({
      ...validValues,
      status: 'approved',
      institute: 'ins-001',
      reviewNote: 'Published',
    } as InstituteProgramFormValues);

    expect(payload).not.toHaveProperty('status');
    expect(payload).not.toHaveProperty('institute');
    expect(payload).not.toHaveProperty('reviewNote');
    expect(payload).not.toHaveProperty('category');
    expect(payload).not.toHaveProperty('location');
  });
});

describe('toInstituteProgramFormValues', () => {
  it('maps an API program to the form shape', () => {
    const program: InstituteProgram = {
      id: 'prog-001',
      title: 'Leadership Essentials',
      slug: 'leadership-essentials-abc123',
      category: { id: 'cat-open', name: 'Open Enrollment Programs' },
      description: validValues.description,
      shortDescription: 'Short description',
      startDate: `${futureDate()}T00:00:00.000Z`,
      startTime: '09:30',
      location: { id: 'loc-lahore', name: 'Lahore' },
      totalSeats: 30,
      totalDays: 2,
      price: 15000,
      currency: 'PKR',
      source: 'institute',
      status: 'approved',
      isPublished: true,
    imageUrl: null,
    };

    expect(toInstituteProgramFormValues(program)).toEqual({
      title: program.title,
      categoryId: 'cat-open',
      description: program.description,
      startDate: futureDate(),
      startTime: '09:30',
      locationId: 'loc-lahore',
      totalSeats: 30,
      totalDays: 2,
      price: 15000,
    });
  });
});
