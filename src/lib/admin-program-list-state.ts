import type {
  AdminProgramListQuery,
  ProgramSource,
  ProgramStatus,
} from '@/types/admin';

export type AdminProgramPageSize = 10 | 25 | 50;
export type AdminProgramTab = 'all' | 'pending' | 'institute' | 'admin';

export interface AdminProgramListState {
  page: number;
  limit: AdminProgramPageSize;
  search: string;
  status: ProgramStatus | '';
  source: ProgramSource | '';
  category: string;
}

const STATUSES: ProgramStatus[] = ['pending', 'approved', 'rejected'];
const SOURCES: ProgramSource[] = ['admin', 'institute'];
const PAGE_SIZES: AdminProgramPageSize[] = [10, 25, 50];

export function parseAdminProgramListState(queryString: string): AdminProgramListState {
  const params = new URLSearchParams(queryString);
  const page = Number(params.get('page'));
  const limit = Number(params.get('limit'));
  const status = params.get('status') ?? '';
  const source = params.get('source') ?? '';
  const category = (params.get('category') ?? '').trim();

  return {
    page: Number.isInteger(page) && page > 0 ? page : 1,
    limit: PAGE_SIZES.includes(limit as AdminProgramPageSize) ? (limit as AdminProgramPageSize) : 10,
    search: (params.get('search') ?? '').trim(),
    status: STATUSES.includes(status as ProgramStatus) ? (status as ProgramStatus) : '',
    source: SOURCES.includes(source as ProgramSource) ? (source as ProgramSource) : '',
    category,
  };
}

/** Tabs are presets over the same status/source query parameters used by the selects. */
export function activeAdminProgramTab(state: AdminProgramListState): AdminProgramTab {
  if (state.source === 'institute') return 'institute';
  if (state.source === 'admin') return 'admin';
  if (state.status === 'pending') return 'pending';
  return 'all';
}

export function toAdminProgramQuery(state: AdminProgramListState): AdminProgramListQuery {
  return {
    page: state.page,
    limit: state.limit,
    search: state.search.trim() || undefined,
    status: state.status || undefined,
    source: state.source || undefined,
    category: state.category || undefined,
  };
}

export function buildAdminProgramListHref(
  pathname: string,
  currentQuery: string,
  updates: Partial<AdminProgramListState>,
): string {
  const params = new URLSearchParams(currentQuery);
  const resetsPage =
    updates.search !== undefined ||
    updates.status !== undefined ||
    updates.source !== undefined ||
    updates.category !== undefined ||
    updates.limit !== undefined;
  const next = { ...parseAdminProgramListState(currentQuery), ...updates };
  if (resetsPage && updates.page === undefined) next.page = 1;

  if (next.page > 1) params.set('page', String(next.page));
  else params.delete('page');
  if (next.limit !== 10) params.set('limit', String(next.limit));
  else params.delete('limit');
  if (next.search.trim()) params.set('search', next.search.trim());
  else params.delete('search');
  if (next.status) params.set('status', next.status);
  else params.delete('status');
  if (next.source) params.set('source', next.source);
  else params.delete('source');
  if (next.category) params.set('category', next.category);
  else params.delete('category');

  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
