'use client';

import { Suspense, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonStyles } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { listAdminCategories, listAdminPrograms } from '@/lib/api/admin';
import { isApiError } from '@/lib/api/errors';
import {
  activeAdminProgramTab,
  buildAdminProgramListHref,
  parseAdminProgramListState,
  toAdminProgramQuery,
  type AdminProgramListState,
  type AdminProgramPageSize,
  type AdminProgramTab,
} from '@/lib/admin-program-list-state';
import { formatDate } from '@/lib/utils';
import type { AdminProgram, ProgramSource, ProgramStatus } from '@/types/admin';
import { DataTable, type DataTableColumn } from './DataTable';
import { StatusBadge } from './StatusBadge';

const TABS: { id: AdminProgramTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending review' },
  { id: 'institute', label: 'Institute-created' },
  { id: 'admin', label: 'Admin-created' },
];

const STATUS_OPTIONS: { value: ProgramStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];

const SOURCE_OPTIONS: { value: ProgramSource; label: string }[] = [
  { value: 'admin', label: 'Admin' },
  { value: 'institute', label: 'Institute' },
];

function LoadingRows() {
  return (
    <div role="status" aria-label="Loading programs" className="space-y-3">
      {Array.from({ length: 5 }, (_, index) => (
        <Skeleton key={index} className="h-12 w-full" />
      ))}
    </div>
  );
}

function sourceName(row: AdminProgram): string {
  return row.source === 'admin' ? 'Admin' : (row.instituteCompanyName ?? 'Institute');
}

const PROGRAM_IMAGE_FALLBACK = '/images/programs/fallback.webp';

function columns(): DataTableColumn<AdminProgram>[] {
  return [
    {
      key: 'image',
      label: 'Image',
      className: 'w-20',
      render: (row) => (
        <div className="h-12 w-[4.8rem] overflow-hidden rounded-md border border-line bg-surface-muted">
          {/* eslint-disable-next-line @next/next/no-img-element -- admin list thumbnail uses role-specific preview URL or local fallback */}
          <img
            src={row.imageUrl || PROGRAM_IMAGE_FALLBACK}
            alt=""
            width={96}
            height={60}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
      ),
    },
    {
      key: 'title',
      label: 'Title',
      render: (row) => (
        <Link
          className="font-semibold text-navy-900 underline-offset-4 hover:underline"
          href={`/admin/programs/${encodeURIComponent(row.id)}`}
        >
          {row.title}
        </Link>
      ),
    },
    { key: 'source', label: 'Source', render: (row) => sourceName(row) },
    { key: 'category', label: 'Category', render: (row) => row.category?.name ?? '—' },
    { key: 'date', label: 'Date', render: (row) => formatDate(row.startDate) },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'published',
      label: 'Published',
      render: (row) => (
        <Badge variant={row.isPublished ? 'success' : 'neutral'}>
          {row.isPublished ? 'Published' : 'Unpublished'}
        </Badge>
      ),
    },
  ];
}

function tabUpdates(tab: AdminProgramTab): Partial<AdminProgramListState> {
  switch (tab) {
    case 'pending':
      return { status: 'pending', source: '' };
    case 'institute':
      return { status: '', source: 'institute' };
    case 'admin':
      return { status: '', source: 'admin' };
    case 'all':
    default:
      return { status: '', source: '' };
  }
}

export function AdminProgramsList() {
  return (
    <Suspense fallback={<LoadingRows />}>
      <AdminProgramsListContent />
    </Suspense>
  );
}

function AdminProgramsListContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const state = parseAdminProgramListState(queryString);
  const { data, error, isLoading, mutate } = useSWR(
    ['admin-programs', queryString],
    () => listAdminPrograms(toAdminProgramQuery(state)),
    { keepPreviousData: true, shouldRetryOnError: false },
  );
  const { data: categories } = useSWR('admin-categories', listAdminCategories, {
    shouldRetryOnError: false,
  });

  useEffect(() => {
    if (isApiError(error) && error.status === 401) {
      router.replace('/admin/login');
    }
  }, [error, router]);

  const updateUrl = useCallback(
    (updates: Partial<AdminProgramListState>) => {
      router.replace(buildAdminProgramListHref(pathname, queryString, updates), {
        scroll: false,
      });
    },
    [pathname, queryString, router],
  );

  if (isApiError(error) && error.status === 401) return null;

  const activeTab = activeAdminProgramTab(state);
  const hasFilters = Boolean(state.search || state.status || state.source || state.category);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Programs
          </h1>
          <p className="mt-1 text-sm text-muted">
            Create programs and review the ones submitted by institutes.
          </p>
        </div>
        <Link className={buttonStyles({ size: 'sm' })} href="/admin/programs/new">
          New Program
        </Link>
      </header>

      <div
        role="tablist"
        aria-label="Program views"
        className="flex flex-wrap gap-2 rounded-2xl border border-line bg-surface p-3"
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={buttonStyles({
              variant: activeTab === tab.id ? 'secondary' : 'outline',
              size: 'sm',
            })}
            onClick={() => updateUrl(tabUpdates(tab.id))}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 rounded-2xl border border-line bg-surface p-4 md:grid-cols-2 xl:grid-cols-5">
        <Input
          type="search"
          label="Search by title"
          value={state.search}
          placeholder="Search programs"
          onChange={(event) => updateUrl({ search: event.target.value })}
        />
        <Select
          label="Status"
          value={state.status}
          onChange={(event) => updateUrl({ status: event.target.value as ProgramStatus | '' })}
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <Select
          label="Source"
          value={state.source}
          onChange={(event) => updateUrl({ source: event.target.value as ProgramSource | '' })}
        >
          <option value="">All sources</option>
          {SOURCE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <Select
          label="Category"
          value={state.category}
          onChange={(event) => updateUrl({ category: event.target.value })}
        >
          <option value="">All categories</option>
          {(categories ?? []).map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </Select>
        <Select
          label="Rows per page"
          value={state.limit}
          onChange={(event) =>
            updateUrl({ limit: Number(event.target.value) as AdminProgramPageSize })
          }
        >
          {[10, 25, 50].map((limit) => (
            <option key={limit} value={limit}>
              {limit}
            </option>
          ))}
        </Select>
      </div>

      {error ? (
        <Alert variant="danger" title="Unable to load programs">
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
                  {data.meta.total === 0 && !hasFilters ? 'No programs yet' : 'No programs found'}
                </h2>
                <p className="mt-2 text-sm text-muted">
                  {data.meta.total === 0 && !hasFilters
                    ? 'Admin-created and institute-submitted programs will appear here.'
                    : 'Try adjusting or clearing the current filters.'}
                </p>
              </div>
            ) : (
              <DataTable
                caption="Admin programs"
                columns={columns()}
                rows={data.data}
                getRowKey={(row) => row.id}
              />
            )}
          </Card>

          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p aria-live="polite" className="text-sm text-muted">
              {data.meta.total === 0
                ? 'Showing 0 programs'
                : `Showing ${(data.meta.page - 1) * data.meta.limit + 1}–${Math.min(
                    data.meta.page * data.meta.limit,
                    data.meta.total,
                  )} of ${data.meta.total}`}
            </p>
            <Pagination
              page={data.meta.page}
              totalPages={data.meta.totalPages}
              label="Program pages"
              onPageChange={(page) => updateUrl({ page })}
            />
          </div>
        </>
      ) : null}
    </div>
  );
}
