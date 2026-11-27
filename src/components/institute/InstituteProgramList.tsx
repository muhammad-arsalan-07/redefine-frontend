'use client';

import { Suspense, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import { Alert } from '@/components/ui/Alert';
import { Button, buttonStyles } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Pagination } from '@/components/ui/Pagination';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { listInstitutePrograms } from '@/lib/api/institute';
import { isApiError } from '@/lib/api/errors';
import {
  DataTable,
  StatusBadge,
  type DataTableColumn,
} from '@/lib/institute-shared-components';
import {
  buildInstituteProgramListHref,
  parseInstituteProgramListState,
  toInstituteProgramQuery,
  type InstituteProgramPageSize,
  type InstituteProgramListState,
} from '@/lib/institute-program-list-state';
import { formatDate } from '@/lib/utils';
import type { InstituteProgram } from '@/types/institute';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
] as const;

function LoadingRows() {
  return (
    <div role="status" aria-label="Loading programs" className="space-y-3">
      {Array.from({ length: 5 }, (_, index) => (
        <Skeleton key={index} className="h-12 w-full" />
      ))}
    </div>
  );
}

const PROGRAM_IMAGE_FALLBACK = '/images/programs/fallback.webp';

function columns(): DataTableColumn<InstituteProgram>[] {
  return [
    {
      key: 'image',
      label: 'Image',
      className: 'w-20',
      render: (row) => (
        <div className="h-12 w-[4.8rem] overflow-hidden rounded-md border border-line bg-surface-muted">
          {/* eslint-disable-next-line @next/next/no-img-element -- institute list thumbnail uses role-specific preview URL or local fallback */}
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
      label: 'Program',
      render: (row) => (
        <Link
          className="font-semibold text-navy-900 underline-offset-4 hover:underline"
          href={`/institute/programs/${encodeURIComponent(row.id)}`}
        >
          {row.title}
        </Link>
      ),
    },
    { key: 'category', label: 'Category', render: (row) => row.category?.name ?? '—' },
    { key: 'date', label: 'Date', render: (row) => formatDate(row.startDate) },
    { key: 'location', label: 'Location', render: (row) => row.location?.name ?? '—' },
    { key: 'seats', label: 'Seats', render: (row) => row.totalSeats },
    { key: 'price', label: 'Price', render: (row) => `PKR ${row.price}` },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge status={row.status} /> },
    {
      key: 'reviewNote',
      label: 'Review note',
      render: (row) => (row.status === 'rejected' ? row.reviewNote ?? '—' : '—'),
    },
  ];
}

/** Suspense boundary for the URL-driven list state. */
export function InstituteProgramList() {
  return (
    <Suspense fallback={<LoadingRows />}>
      <InstituteProgramListContent />
    </Suspense>
  );
}

function InstituteProgramListContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const state = parseInstituteProgramListState(queryString);
  const { data, error, isLoading, mutate } = useSWR(
    ['institute-programs', queryString],
    () => listInstitutePrograms(toInstituteProgramQuery(state)),
    { keepPreviousData: true, shouldRetryOnError: false },
  );

  useEffect(() => {
    if (isApiError(error) && error.status === 401) {
      router.replace('/institute/login');
    }
  }, [error, router]);

  const updateUrl = useCallback(
    (updates: Partial<InstituteProgramListState>) => {
      router.replace(buildInstituteProgramListHref(pathname, queryString, updates), {
        scroll: false,
      });
    },
    [pathname, queryString, router],
  );

  if (isApiError(error) && error.status === 401) return null;

  const hasFilters = Boolean(state.search || state.status);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            My Programs
          </h1>
          <p className="mt-1 text-sm text-muted">Create and manage your institute&apos;s programs.</p>
        </div>
        <Link className={buttonStyles({ size: 'sm' })} href="/institute/programs/new">
          New Program
        </Link>
      </header>

      <div className="grid gap-4 rounded-2xl border border-line bg-surface p-4 md:grid-cols-3">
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
          onChange={(event) =>
            updateUrl({ status: event.target.value as InstituteProgramListState['status'] })
          }
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
        <Select
          label="Rows per page"
          value={state.limit}
          onChange={(event) =>
            updateUrl({ limit: Number(event.target.value) as InstituteProgramPageSize })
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
                    ? 'Create your first program to get started.'
                    : 'Try adjusting or clearing the current filters.'}
                </p>
              </div>
            ) : (
              <DataTable
                caption="Institute programs"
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
