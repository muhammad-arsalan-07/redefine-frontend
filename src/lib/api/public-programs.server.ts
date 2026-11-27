import { cacheLife } from 'next/cache';
import { isPublicProgram } from '@/lib/programs';
import type { PublicProgram } from '@/types/program';

const DEFAULT_BACKEND_ORIGIN = 'http://localhost:4000';

/** Server-side fetches cannot use the browser rewrite path. */
export function getBackendOrigin(): string {
  return (process.env.BACKEND_INTERNAL_URL ?? DEFAULT_BACKEND_ORIGIN).replace(/\/$/, '');
}

function readEnvelopeData(payload: unknown): unknown {
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'success' in payload &&
    payload.success === true &&
    'data' in payload
  ) {
    return payload.data;
  }
  return payload;
}

async function readJson(response: Response): Promise<unknown> {
  if (!response.ok) return null;

  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) return null;

  try {
    return readEnvelopeData(await response.json());
  } catch {
    return null;
  }
}

async function fetchPublicJson(path: string): Promise<unknown> {
  try {
    const response = await fetch(`${getBackendOrigin()}${path}`, {
      headers: { accept: 'application/json' },
    });
    return await readJson(response);
  } catch {
    return null;
  }
}

/**
 * Cached public program lookup for on-demand detail pages.
 * Uses Cache Components caching with ~60s revalidation.
 */
export async function fetchPublicProgramBySlug(slug: string): Promise<PublicProgram | null> {
  'use cache';
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });

  const payload = await fetchPublicJson(`/api/v1/programs/${encodeURIComponent(slug)}`);
  return isPublicProgram(payload) ? payload : null;
}

/** Cached public program list for server-rendered public pages. */
export async function fetchPublicProgramsCached(): Promise<PublicProgram[]> {
  'use cache';
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });

  const payload = await fetchPublicJson('/api/v1/programs');
  return Array.isArray(payload) ? payload.filter(isPublicProgram) : [];
}

/** Public program slugs for sitemap generation; never throws during build. */
export async function fetchPublicProgramSlugs(): Promise<string[]> {
  const programs = await fetchPublicProgramsCached().catch(() => []);
  return programs.map((program) => program.slug);
}

/** Public program list for server-rendered public pages; never throws. */
export async function fetchPublicPrograms(): Promise<PublicProgram[]> {
  return fetchPublicProgramsCached().catch(() => []);
}
