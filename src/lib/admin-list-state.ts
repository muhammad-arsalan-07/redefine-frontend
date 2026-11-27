import type {
  AdminListQuery,
  ApplicationStatus,
  ContactMessageStatus,
  RegistrationType,
} from '@/types/admin';

export type AdminResource = 'trainers' | 'business' | 'messages';
export type AdminListStatus = ApplicationStatus | ContactMessageStatus;
export type AdminPageSize = 10 | 25 | 50;

export interface AdminListState {
  page: number;
  limit: AdminPageSize;
  search: string;
  status: AdminListStatus | '';
  registrationType: RegistrationType | '';
  from: string;
  to: string;
}

const APPLICATION_STATUSES: ApplicationStatus[] = [
  'pending',
  'contacted',
  'approved',
  'rejected',
];
const MESSAGE_STATUSES: ContactMessageStatus[] = ['new', 'handled'];
const REGISTRATION_TYPES: RegistrationType[] = ['individual', 'institute'];
const PAGE_SIZES: AdminPageSize[] = [10, 25, 50];

export function parseAdminListState(
  queryString: string,
  resource: AdminResource,
): AdminListState {
  const params = new URLSearchParams(queryString);
  const page = Number(params.get('page'));
  const limit = Number(params.get('limit'));
  const status = params.get('status') ?? '';
  const registrationType = params.get('registrationType') ?? '';
  const isAllowedStatus =
    resource === 'messages'
      ? MESSAGE_STATUSES.some((allowed) => allowed === status)
      : APPLICATION_STATUSES.some((allowed) => allowed === status);
  const isAllowedRegistrationType =
    resource === 'trainers' &&
    REGISTRATION_TYPES.some((allowed) => allowed === registrationType);

  return {
    page: Number.isInteger(page) && page > 0 ? page : 1,
    limit: PAGE_SIZES.includes(limit as AdminPageSize) ? (limit as AdminPageSize) : 10,
    search: params.get('search') ?? '',
    status: isAllowedStatus ? (status as AdminListStatus) : '',
    registrationType: isAllowedRegistrationType ? (registrationType as RegistrationType) : '',
    from: params.get('from') ?? '',
    to: params.get('to') ?? '',
  };
}

export function toAdminListQuery(state: AdminListState): AdminListQuery {
  return {
    page: state.page,
    limit: state.limit,
    search: state.search || undefined,
    status: state.status || undefined,
    registrationType: state.registrationType || undefined,
    from: state.from || undefined,
    to: state.to || undefined,
    sortBy: 'createdAt',
    order: 'desc',
  };
}

export function buildAdminListHref(
  pathname: string,
  currentQuery: string,
  updates: Partial<AdminListState>,
  resource: AdminResource = 'trainers',
): string {
  const params = new URLSearchParams(currentQuery);
  const resetsPage =
    updates.search !== undefined ||
    updates.status !== undefined ||
    updates.registrationType !== undefined ||
    updates.limit !== undefined ||
    updates.from !== undefined ||
    updates.to !== undefined;
  const next = { ...parseAdminListState(currentQuery, resource), ...updates };
  if (resetsPage && updates.page === undefined) next.page = 1;

  if (next.page > 1) params.set('page', String(next.page));
  else params.delete('page');
  if (next.limit !== 10) params.set('limit', String(next.limit));
  else params.delete('limit');
  if (next.search.trim()) params.set('search', next.search.trim());
  else params.delete('search');
  if (next.status) params.set('status', next.status);
  else params.delete('status');
  if (next.registrationType) params.set('registrationType', next.registrationType);
  else params.delete('registrationType');
  if (next.from) params.set('from', next.from);
  else params.delete('from');
  if (next.to) params.set('to', next.to);
  else params.delete('to');

  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
