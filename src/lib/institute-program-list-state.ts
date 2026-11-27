import type {
  InstituteProgramListQuery,
  InstituteProgramStatus,
} from '@/types/institute';

export type InstituteProgramPageSize = 10 | 25 | 50;

export interface InstituteProgramListState {
  page: number;
  limit: InstituteProgramPageSize;
  search: string;
  status: InstituteProgramStatus | '';
}

const STATUSES: InstituteProgramStatus[] = ['pending', 'approved', 'rejected'];
const PAGE_SIZES: InstituteProgramPageSize[] = [10, 25, 50];

/** Parses the URL query into a safe list state; invalid values fall back. */
export function parseInstituteProgramListState(queryString: string): InstituteProgramListState {
  const params = new URLSearchParams(queryString);
  const page = Number(params.get('page'));
  const limit = Number(params.get('limit'));
  const status = params.get('status') ?? '';

  return {
    page: Number.isInteger(page) && page > 0 ? page : 1,
    limit: PAGE_SIZES.includes(limit as InstituteProgramPageSize)
      ? (limit as InstituteProgramPageSize)
      : 10,
    search: params.get('search') ?? '',
    status: STATUSES.includes(status as InstituteProgramStatus)
      ? (status as InstituteProgramStatus)
      : '',
  };
}

export function toInstituteProgramQuery(state: InstituteProgramListState): InstituteProgramListQuery {
  return {
    page: state.page,
    limit: state.limit,
    search: state.search.trim() || undefined,
    status: state.status || undefined,
  };
}

/** Builds the next URL and resets pagination when a filter changes. */
export function buildInstituteProgramListHref(
  pathname: string,
  currentQuery: string,
  updates: Partial<InstituteProgramListState>,
): string {
  const params = new URLSearchParams(currentQuery);
  const resetsPage =
    updates.search !== undefined || updates.status !== undefined || updates.limit !== undefined;
  const next = { ...parseInstituteProgramListState(currentQuery), ...updates };
  if (resetsPage && updates.page === undefined) next.page = 1;

  if (next.page > 1) params.set('page', String(next.page));
  else params.delete('page');
  if (next.limit !== 10) params.set('limit', String(next.limit));
  else params.delete('limit');
  if (next.search.trim()) params.set('search', next.search.trim());
  else params.delete('search');
  if (next.status) params.set('status', next.status);
  else params.delete('status');

  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
