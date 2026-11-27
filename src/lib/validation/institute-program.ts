import { z } from 'zod';
import type {
  InstituteProgram,
  InstituteProgramPayload,
} from '@/types/institute';

/**
 * Institute/admin program form validation — CR-04 Phase 6.
 *
 * These rules mirror the Phase 5 backend DTOs so the browser can give immediate
 * feedback. The backend remains authoritative. Category and location are
 * backend-managed references selected by id; the form never submits free text.
 */

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const PROGRAM_START_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function parseCalendarDate(value: string): Date | undefined {
  if (!ISO_DATE_PATTERN.test(value)) return undefined;

  const [yearText, monthText, dayText] = value.split('-');
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  if (month < 1 || month > 12 || day < 1 || day > 31) return undefined;

  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() + 1 !== month ||
    date.getUTCDate() !== day
  ) {
    return undefined;
  }

  return date;
}

function todayUTC(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

/** The nine editable fields accepted by program create/update endpoints. */
export const instituteProgramSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Program Name must be at least 2 characters.')
    .max(150, 'Program Name must be 150 characters or fewer.'),
  categoryId: z.string().min(1, 'Select a category.'),
  description: z
    .string()
    .trim()
    .min(30, 'Description must be at least 30 characters.')
    .max(2000, 'Description must be 2000 characters or fewer.'),
  startDate: z
    .string()
    .refine(
      (value) => {
        const date = parseCalendarDate(value);
        return date !== undefined && date >= todayUTC();
      },
      'Choose a calendar date from today onward.',
    ),
  startTime: z
    .string()
    .regex(PROGRAM_START_TIME_PATTERN, 'Enter a time in HH:mm format.'),
  locationId: z.string().min(1, 'Select a location.'),
  totalSeats: z.coerce
    .number({ message: 'Total Seats must be a whole number.' })
    .int('Total Seats must be a whole number.')
    .min(1, 'Total Seats must be at least 1.')
    .max(10000, 'Total Seats must be 10000 or fewer.'),
  totalDays: z.coerce
    .number({ message: 'Total Days must be a whole number.' })
    .int('Total Days must be a whole number.')
    .min(1, 'Total Days must be at least 1.')
    .max(365, 'Total Days must be 365 or fewer.'),
  price: z.coerce
    .number({ message: 'Price must be a number.' })
    .min(0, 'Price cannot be negative.')
    .max(10000000, 'Price must be 10000000 or less.'),
});

export type InstituteProgramFormValues = z.infer<typeof instituteProgramSchema>;

export function toInstituteProgramFormValues(
  program?: Partial<
    Pick<
      InstituteProgram,
      | 'title'
      | 'category'
      | 'description'
      | 'startDate'
      | 'startTime'
      | 'location'
      | 'totalSeats'
      | 'totalDays'
      | 'price'
    >
  >,
): InstituteProgramFormValues {
  return {
    title: program?.title ?? '',
    categoryId: program?.category?.id ?? '',
    description: program?.description ?? '',
    startDate: program?.startDate?.slice(0, 10) ?? '',
    startTime: program?.startTime ?? '',
    locationId: program?.location?.id ?? '',
    totalSeats: program?.totalSeats ?? 1,
    totalDays: program?.totalDays ?? 1,
    price: program?.price ?? 0,
  };
}

/**
 * Builds the API payload from validated form values. The key set is fixed to
 * the nine editable fields so form code cannot accidentally include status or
 * publication data in create/update requests.
 */
export function buildInstituteProgramPayload(
  values: InstituteProgramFormValues,
): InstituteProgramPayload {
  return {
    title: values.title.trim(),
    categoryId: values.categoryId,
    description: values.description.trim(),
    startDate: values.startDate,
    startTime: values.startTime,
    locationId: values.locationId,
    totalSeats: values.totalSeats,
    totalDays: values.totalDays,
    price: values.price,
  };
}
