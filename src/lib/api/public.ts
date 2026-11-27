import { isPublicProgram } from '@/lib/programs';
import type {
  ContactFormValues,
  InstituteRegistrationPayload,
  PartnerRegistrationPayload,
} from '@/lib/validation/schemas';
import type { PublicProgram, PublicProgramFilterOptions, PublicProgramRef } from '@/types/program';
import { api } from './client';

/**
 * Public form submissions — blueprint section 7.4.
 *
 * Components never call `fetch` directly: they use these helpers so the base
 * path, credentials and error handling stay in one place.
 */

/** Body returned by the backend on a successful (201) submission. */
export interface SubmissionReceipt {
  id: string;
  message: string;
}

/** POST /contact-messages */
export function submitContact(values: ContactFormValues): Promise<SubmissionReceipt> {
  return api.post<SubmissionReceipt>('/contact-messages', values);
}

/** POST /trainer-applications — unchanged individual trainer contract. */
export function submitTrainerApplication(
  values: PartnerRegistrationPayload,
): Promise<SubmissionReceipt> {
  return api.post<SubmissionReceipt>('/trainer-applications', values);
}

/**
 * POST /institute-applications.
 *
 * The payload builder resolves the "Other" industry choice and strips the
 * helper field, confirmation and honeypot before they reach this helper.
 */
export function submitInstituteApplication(
  values: InstituteRegistrationPayload,
): Promise<SubmissionReceipt> {
  return api.post<SubmissionReceipt>('/institute-applications', values);
}

function isPublicProgramRef(value: unknown): value is PublicProgramRef {
  if (typeof value !== 'object' || value === null) return false;
  const ref = value as Record<string, unknown>;
  return (
    typeof ref.id === 'string' &&
    ref.id.length > 0 &&
    typeof ref.name === 'string' &&
    ref.name.length > 0 &&
    typeof ref.slug === 'string' &&
    ref.slug.length > 0
  );
}

/**
 * GET /programs — approved published programmes only.
 *
 * Invalid payloads are discarded at this boundary so malformed responses do not
 * leak into the public UI.
 */
export async function fetchPublicPrograms(): Promise<PublicProgram[]> {
  const payload = await api.get<unknown>('/programs');
  return Array.isArray(payload) ? payload.filter(isPublicProgram) : [];
}

/** GET /programs/filter-options — public category/location options. */
export async function fetchPublicProgramFilterOptions(): Promise<PublicProgramFilterOptions> {
  const payload = await api.get<unknown>('/programs/filter-options');
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'categories' in payload &&
    'locations' in payload &&
    Array.isArray((payload as { categories: unknown }).categories) &&
    Array.isArray((payload as { locations: unknown }).locations)
  ) {
    const data = payload as { categories: unknown[]; locations: unknown[] };
    return {
      categories: data.categories.filter(isPublicProgramRef),
      locations: data.locations.filter(isPublicProgramRef),
    };
  }

  return { categories: [], locations: [] };
}

/** GET /programs/:slug — public program detail for contact prefill. */
export async function fetchPublicProgramBySlug(slug: string): Promise<PublicProgram | null> {
  try {
    const payload = await api.get<unknown>(`/programs/${encodeURIComponent(slug)}`);
    return isPublicProgram(payload) ? payload : null;
  } catch {
    return null;
  }
}
