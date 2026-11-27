import type {
  PublicProgram,
  PublicProgramFilterOptions,
  PublicProgramRef,
} from '@/types/program';

export const PROGRAM_FALLBACK_IMAGE = '/images/programs/fallback.webp';

export interface ProgramFilters {
  /** Category slug, or 'all'/undefined for every category. */
  category?: string | null;
  /** Free-text query. Whitespace-separated terms must all match (AND). */
  q?: string | null;
  /**
   * Program-name query. Matches the title only, case-insensitively. Every
   * whitespace-separated term must appear (AND semantics).
   */
  name?: string | null;
  /** Location slug, or 'all'/undefined for every location. */
  location?: string | null;
}

function isRef(value: unknown): value is PublicProgramRef {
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

/** Runtime guard for public program payloads at API boundaries. */
export function isPublicProgram(value: unknown): value is PublicProgram {
  if (typeof value !== 'object' || value === null) return false;

  const item = value as Record<string, unknown>;
  for (const key of ['id', 'slug', 'title', 'description', 'shortDescription'] as const) {
    if (typeof item[key] !== 'string' || item[key] === '') return false;
  }

  if (!isRef(item.category) || !isRef(item.location)) return false;

  if (item.imageUrl !== null && typeof item.imageUrl !== 'string') return false;

  for (const key of ['startDate', 'startTime', 'currency'] as const) {
    if (item[key] !== undefined && item[key] !== null && typeof item[key] !== 'string') {
      return false;
    }
  }

  for (const key of ['totalSeats', 'totalDays', 'price'] as const) {
    if (
      item[key] !== undefined &&
      item[key] !== null &&
      (typeof item[key] !== 'number' || !Number.isFinite(item[key]))
    ) {
      return false;
    }
  }

  return true;
}

const PROGRAM_DATE_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** Format an API date for public display without depending on the server locale. */
export function formatProgramDate(value: string | undefined | null): string | undefined {
  if (!value) return undefined;

  const dateValue = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00Z` : value;
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime()) ? undefined : PROGRAM_DATE_FORMATTER.format(date);
}

/** Format a 24-hour `HH:mm` value as a readable 12-hour time. */
export function formatProgramTime(value: string | undefined | null): string | undefined {
  if (!value) return undefined;

  const match = value.trim().match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i);
  if (!match) return undefined;

  const minutes = Number(match[2]);
  let hours = Number(match[1]);
  const meridiem = match[3]?.toUpperCase();

  if (meridiem) {
    if (hours < 1 || hours > 12 || minutes > 59) return undefined;
    hours = (hours % 12) + (meridiem === 'PM' ? 12 : 0);
  } else if (hours > 23 || minutes > 59) {
    return undefined;
  }

  const suffix = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

/** Format a price with its currency code; PKR is the catalogue default. */
export function formatProgramPrice(
  price: number | undefined | null,
  currency?: string | undefined | null,
): string | undefined {
  if (typeof price !== 'number' || !Number.isFinite(price)) return undefined;

  const code = (currency ?? 'PKR').trim().toUpperCase() || 'PKR';
  const amount = new Intl.NumberFormat('en-PK', {
    maximumFractionDigits: Number.isInteger(price) ? 0 : 2,
  }).format(price);
  return `${code} ${amount}`;
}

export function getProgramImageUrl(program: Pick<PublicProgram, 'imageUrl'>): string {
  return program.imageUrl || PROGRAM_FALLBACK_IMAGE;
}

function normalize(value: string | null | undefined): string {
  return (value ?? '').trim().toLocaleLowerCase();
}

function splitTerms(value: string | null | undefined): string[] {
  const normalized = normalize(value);
  return normalized ? normalized.split(/\s+/) : [];
}

function searchableText(program: PublicProgram): string {
  return [
    program.title,
    program.shortDescription,
    program.description,
    program.category.name,
    program.location.name,
  ]
    .join(' ')
    .toLocaleLowerCase();
}

/**
 * Client-side filtering over backend-loaded public programs.
 *
 * When public programs approach 200, switch to server-side pagination and
 * filtering (the backend already supports category/location/search query
 * parameters) instead of filtering the full list in the browser.
 */
export function filterPrograms(
  list: PublicProgram[],
  { category, q, name, location }: ProgramFilters = {},
): PublicProgram[] {
  const queryTerms = splitTerms(q);
  const nameTerms = splitTerms(name);

  return list.filter((program) => {
    if (category && category !== 'all' && program.category.slug !== category) return false;
    if (location && location !== 'all' && program.location.slug !== location) return false;

    if (queryTerms.length > 0) {
      const haystack = searchableText(program);
      if (!queryTerms.every((term) => haystack.includes(term))) return false;
    }

    if (nameTerms.length > 0) {
      const title = program.title.toLocaleLowerCase();
      if (!nameTerms.every((term) => title.includes(term))) return false;
    }

    return true;
  });
}

export function getRelatedPrograms(
  programs: PublicProgram[],
  slug: string,
  limit = 3,
): PublicProgram[] {
  const current = programs.find((program) => program.slug === slug);
  if (!current) return [];

  return programs
    .filter(
      (program) =>
        program.category.slug === current.category.slug && program.slug !== slug,
    )
    .slice(0, limit);
}

export function sortProgramRefs(refs: PublicProgramRef[]): PublicProgramRef[] {
  return [...refs].sort((a, b) => a.name.localeCompare(b.name));
}

export function normalizeFilterOptions(
  options: PublicProgramFilterOptions | null | undefined,
): PublicProgramFilterOptions {
  return {
    categories: sortProgramRefs(options?.categories ?? []),
    locations: sortProgramRefs(options?.locations ?? []),
  };
}
