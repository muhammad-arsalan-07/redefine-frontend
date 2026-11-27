'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import useSWR, { useSWRConfig } from 'swr';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { getAdminProgram } from '@/lib/api/admin';
import { isApiError } from '@/lib/api/errors';
import { formatDate } from '@/lib/utils';
import type { AdminProgram } from '@/types/admin';
import { AdminProgramActions } from './AdminProgramActions';
import { AdminProgramForm } from './AdminProgramForm';
import { DetailField } from './DetailField';
import { StatusBadge } from './StatusBadge';

function formatDateTime(value?: string): string {
  return value ? formatDate(value, { dateStyle: 'medium', timeStyle: 'short' }) : '—';
}

function DetailLoading() {
  return (
    <div role="status" aria-label="Loading program" className="space-y-5">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-64 w-full" />
      <Skeleton className="h-96 w-full" />
    </div>
  );
}

export function AdminProgramDetail({ id }: { id?: string }) {
  const params = useParams<{ id: string }>();
  const routeId = id ?? params.id;
  const router = useRouter();
  const { mutate: mutateCache } = useSWRConfig();
  const { data, error, isLoading, mutate } = useSWR(
    routeId ? ['admin-program', routeId] : null,
    () => getAdminProgram(routeId),
    { shouldRetryOnError: false },
  );

  useEffect(() => {
    if (isApiError(error) && error.status === 401) {
      router.replace('/admin/login');
    }
  }, [error, router]);

  if (isApiError(error) && error.status === 401) return null;

  if (isLoading && !data) return <DetailLoading />;

  if (error || !data) {
    return (
      <Alert variant="danger" title="Unable to load program">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>{isApiError(error) ? error.message : 'This program could not be loaded.'}</span>
          <Button type="button" size="sm" variant="outline" onClick={() => void mutate()}>
            Try again
          </Button>
        </div>
      </Alert>
    );
  }

  const sourceLabel = data.source === 'admin' ? 'Admin' : 'Institute';
  const instituteName = data.instituteCompanyName ?? data.institute ?? '—';

  const onUpdated = (updated: AdminProgram) => {
    void mutate(updated);
    void mutateCache(
      (key) => Array.isArray(key) && key[0] === 'admin-programs',
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Link
        href="/admin/programs"
        className="inline-flex min-h-11 items-center text-sm font-medium text-indigo-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        ← Back to programs
      </Link>

      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <h1 className="whitespace-pre-wrap break-words font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            {data.title}
          </h1>
          <p className="mt-1 break-words whitespace-pre-wrap text-sm text-muted">
            {sourceLabel} · {instituteName}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={data.status} />
          <Badge variant={data.isPublished ? 'success' : 'neutral'}>
            {data.isPublished ? 'Published' : 'Unpublished'}
          </Badge>
        </div>
      </header>

      <Card>
        <h2 className="font-heading text-lg font-bold text-navy-900">Program details</h2>
        <dl className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          <DetailField label="Title" value={data.title} />
          <DetailField label="Slug" value={data.slug} />
          <DetailField label="Category" value={data.category?.name ?? '—'} />
          <DetailField label="Short description" value={data.shortDescription} multiline />
          <DetailField label="Description" value={data.description} multiline className="sm:col-span-2" />
          <DetailField label="Date" value={formatDate(data.startDate)} />
          <DetailField label="Time" value={data.startTime} />
          <DetailField label="Location" value={data.location?.name ?? '—'} />
          <DetailField label="Total seats" value={data.totalSeats} />
          <DetailField label="Total days" value={data.totalDays} />
          <DetailField label="Price" value={`${data.currency} ${data.price}`} />
          <DetailField label="Source" value={sourceLabel} />
          <DetailField label="Institute" value={instituteName} />
          <DetailField label="Status" value={data.status} />
          <DetailField label="Published" value={data.isPublished ? 'Yes' : 'No'} />
          <DetailField label="Review note" value={data.reviewNote} multiline className="sm:col-span-2" />
          <DetailField label="Reviewed at" value={formatDateTime(data.reviewedAt)} />
          <DetailField label="Reviewed by" value={data.reviewedBy ?? '—'} />
          <DetailField label="Created at" value={formatDateTime(data.createdAt)} />
          <DetailField label="Last updated" value={formatDateTime(data.updatedAt)} />
        </dl>
      </Card>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <AdminProgramForm program={data} />
        <AdminProgramActions
          key={`${data.id}-${data.status}-${data.isPublished}-${data.reviewNote ?? ''}`}
          program={data}
          onUpdated={onUpdated}
        />
      </div>
    </div>
  );
}
