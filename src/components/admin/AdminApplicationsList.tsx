'use client';

import { useCallback, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Pagination } from '@/components/ui/Pagination';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatDate } from '@/lib/utils';
import {
  listContactMessages,
  listInstituteApplications,
  listTrainerApplications,
} from '@/lib/api/admin';
import { isApiError } from '@/lib/api/errors';
import {
  buildAdminListHref,
  parseAdminListState,
  toAdminListQuery,
  type AdminListState,
  type AdminListStatus,
  type AdminResource,
} from '@/lib/admin-list-state';
import type {
  ContactMessageListItem,
  InstituteApplicationListItem,
  RegistrationType,
  TrainerApplicationListItem,
} from '@/types/admin';
import { DataTable, type DataTableColumn } from './DataTable';
import { FilterBar } from './FilterBar';
import { RegistrationTypeBadge } from './RegistrationTypeBadge';
import { StatusBadge } from './StatusBadge';

type ListRow =
  | TrainerApplicationListItem
  | InstituteApplicationListItem
  | ContactMessageListItem;

const APPLICATION_STATUS_OPTIONS: { value: AdminListStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];
const MESSAGE_STATUS_OPTIONS: { value: AdminListStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'handled', label: 'Handled' },
];
const REGISTRATION_TYPE_OPTIONS: { value: RegistrationType; label: string }[] = [
  { value: 'individual', label: 'Individual' },
  { value: 'institute', label: 'Institute' },
];

const PAGE_META: Record<AdminResource, { title: string; description: string }> = {
  trainers: {
    title: 'Trainer & Institute Applications',
    description: 'Review individual trainer and institute registrations and manage follow-up.',
  },
  business: {
    title: 'Institute Applications',
    description: 'Review institute applications and manage follow-up.',
  },
  messages: {
    title: 'Contact Messages',
    description: 'Review inquiries received through the contact form.',
  },
};

async function fetchList(resource: AdminResource, state: AdminListState) {
  const query = toAdminListQuery(state);
  switch (resource) {
    case 'trainers':
      return listTrainerApplications(query);
    case 'business':
      return listInstituteApplications(query);
    case 'messages':
      return listContactMessages(query);
  }
}

function applicationHref(resource: AdminResource, id: string): string {
  const collectionPath = resource === 'trainers' ? 'trainers' : resource;
  return `/admin/${collectionPath}/${encodeURIComponent(id)}`;
}

function renderTable(resource: AdminResource, rows: ListRow[]) {
  if (resource === 'trainers') {
    const trainerRows = rows.filter(
      (row): row is TrainerApplicationListItem => 'registrationType' in row,
    );
    const columns: DataTableColumn<TrainerApplicationListItem>[] = [
      {
        key: 'type',
        label: 'Type',
        render: (row) => <RegistrationTypeBadge type={row.registrationType} />,
      },
      {
        key: 'name',
        label: 'Name',
        render: (row) => (
          <Link className="font-semibold text-indigo-600 hover:underline" href={applicationHref(resource, row.id)}>
            {row.displayName}
          </Link>
        ),
      },
      { key: 'email', label: 'Email', render: (row) => row.email },
      { key: 'city', label: 'City', render: (row) => row.city ?? '—' },
      {
        key: 'size',
        label: 'Organization size',
        render: (row) => row.organizationSize ?? '—',
      },
      {
        key: 'status',
        label: 'Status',
        render: (row) => <StatusBadge status={row.status} />,
      },
      { key: 'submitted', label: 'Submitted', render: (row) => formatDate(row.createdAt) },
    ];
    return (
      <DataTable
        caption="Trainer and institute applications"
        columns={columns}
        rows={trainerRows}
        getRowKey={(row) => row.id}
      />
    );
  }

  if (resource === 'business') {
    const instituteRows = rows.filter(
      (row): row is InstituteApplicationListItem => 'companyName' in row,
    );
    const columns: DataTableColumn<InstituteApplicationListItem>[] = [
      {
        key: 'company',
        label: 'Institute',
        render: (row) => (
          <Link className="font-semibold text-indigo-600 hover:underline" href={applicationHref(resource, row.id)}>
            {row.companyName}
          </Link>
        ),
      },
      { key: 'contact', label: 'Contact person', render: (row) => row.contactPersonName },
      { key: 'email', label: 'Email', render: (row) => row.email },
      { key: 'industry', label: 'Industry', render: (row) => row.industry },
      {
        key: 'status',
        label: 'Status',
        render: (row) => <StatusBadge status={row.status} />,
      },
      {
        key: 'account',
        label: 'Account state',
        render: (row) => (
          <Badge variant={row.isActive ? 'success' : 'danger'}>
            {row.isActive ? 'Active' : 'Suspended'}
          </Badge>
        ),
      },
      {
        key: 'password',
        label: 'Password',
        render: (row) =>
          row.hasPassword ? (
            '—'
          ) : (
            <Badge variant="warn">No password</Badge>
          ),
      },
      { key: 'submitted', label: 'Submitted', render: (row) => formatDate(row.createdAt) },
    ];
    return (
      <DataTable
        caption="Institute Applications"
        columns={columns}
        rows={instituteRows}
        getRowKey={(row) => row.id}
      />
    );
  }

  const messageRows = rows.filter(
    (row): row is ContactMessageListItem => 'subject' in row,
  );
  const columns: DataTableColumn<ContactMessageListItem>[] = [
    {
      key: 'name',
      label: 'Name',
      render: (row) => (
        <Link className="font-semibold text-indigo-600 hover:underline" href={applicationHref(resource, row.id)}>
          {row.name}
        </Link>
      ),
    },
    { key: 'email', label: 'Email', render: (row) => row.email },
    { key: 'subject', label: 'Subject', render: (row) => row.subject },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    { key: 'received', label: 'Received', render: (row) => formatDate(row.createdAt) },
  ];
  return (
    <DataTable
      caption="Contact messages"
      columns={columns}
      rows={messageRows}
      getRowKey={(row) => row.id}
    />
  );
}

function LoadingRows() {
  return (
    <div role="status" aria-label="Loading submissions" className="space-y-3">
      {Array.from({ length: 5 }, (_, index) => (
        <Skeleton key={index} className="h-12 w-full" />
      ))}
    </div>
  );
}

export function AdminApplicationsList({ resource }: { resource: AdminResource }) {
  return (
    <Suspense fallback={<LoadingRows />}>
      <AdminApplicationsListContent resource={resource} />
    </Suspense>
  );
}

function AdminApplicationsListContent({ resource }: { resource: AdminResource }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const state = parseAdminListState(queryString, resource);
  const { data, error, isLoading, mutate } = useSWR(
    ['admin-list', resource, queryString],
    () => fetchList(resource, state),
    { keepPreviousData: true, shouldRetryOnError: false },
  );

  useEffect(() => {
    if (isApiError(error) && error.status === 401) {
      router.replace('/admin/login');
    }
  }, [error, router]);

  const updateUrl = useCallback(
    (updates: Partial<AdminListState>) => {
      router.replace(buildAdminListHref(pathname, queryString, updates, resource), {
        scroll: false,
      });
    },
    [pathname, queryString, resource, router],
  );

  if (isApiError(error) && error.status === 401) return null;

  const hasFilters = Boolean(
    state.search || state.status || state.registrationType || state.from || state.to,
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
          {PAGE_META[resource].title}
        </h1>
        <p className="mt-1 text-sm text-muted">{PAGE_META[resource].description}</p>
      </header>

      <FilterBar
        state={state}
        statusOptions={resource === 'messages' ? MESSAGE_STATUS_OPTIONS : APPLICATION_STATUS_OPTIONS}
        typeOptions={resource === 'trainers' ? REGISTRATION_TYPE_OPTIONS : undefined}
        onSearch={(search) => updateUrl({ search })}
        onStatus={(status) => updateUrl({ status })}
        onType={resource === 'trainers' ? (registrationType) => updateUrl({ registrationType }) : undefined}
        onDateRange={(from, to) => updateUrl({ from, to })}
        onLimit={(limit) => updateUrl({ limit })}
      />

      {error ? (
        <Alert variant="danger" title="Unable to load submissions">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{isApiError(error) ? error.message : 'Please try again.'}</span>
            <Button type="button" size="sm" variant="outline" onClick={() => void mutate()}>
              Try again
            </Button>
          </div>
        </Alert>
      ) : null}

      {isLoading && !data ? (
        <LoadingRows />
      ) : data ? (
        <>
          <Card className="overflow-hidden p-0">
            {data.data.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <h2 className="font-heading text-lg font-bold text-navy-900">
                  {data.meta.total === 0 && !hasFilters ? 'No submissions yet' : 'No results found'}
                </h2>
                <p className="mt-2 text-sm text-muted">
                  {data.meta.total === 0 && !hasFilters
                    ? 'New submissions will appear here.'
                    : 'Try adjusting or clearing the current filters.'}
                </p>
              </div>
            ) : (
              renderTable(resource, data.data)
            )}
          </Card>

          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p aria-live="polite" className="text-sm text-muted">
              {data.meta.total === 0
                ? 'Showing 0 submissions'
                : `Showing ${(data.meta.page - 1) * data.meta.limit + 1}–${Math.min(
                    data.meta.page * data.meta.limit,
                    data.meta.total,
                  )} of ${data.meta.total}`}
            </p>
            <Pagination
              page={data.meta.page}
              totalPages={data.meta.totalPages}
              label={`${PAGE_META[resource].title} pages`}
              onPageChange={(page) => updateUrl({ page })}
            />
          </div>
        </>
      ) : null}
    </div>
  );
}
