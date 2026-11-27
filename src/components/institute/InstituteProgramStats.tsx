'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useSWR from 'swr';
import { Layers3 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { listInstitutePrograms } from '@/lib/api/institute';
import { isApiError } from '@/lib/api/errors';
import { StatCard } from '@/lib/institute-shared-components';
import type { InstituteProgramStatus } from '@/types/institute';

interface ProgramCounts {
  pending: number;
  approved: number;
  rejected: number;
}

const STATUSES: InstituteProgramStatus[] = ['pending', 'approved', 'rejected'];

async function fetchCounts(): Promise<ProgramCounts> {
  const responses = await Promise.all(
    STATUSES.map((status) => listInstitutePrograms({ status, page: 1, limit: 1 })),
  );

  return {
    pending: responses[0].meta.total,
    approved: responses[1].meta.total,
    rejected: responses[2].meta.total,
  };
}

/** Dashboard card showing the institute's own program counts by review status. */
export function InstituteProgramStats() {
  const router = useRouter();
  const { data, error, isLoading } = useSWR<ProgramCounts>(
    'institute-program-stats',
    fetchCounts,
    { shouldRetryOnError: false },
  );

  useEffect(() => {
    if (isApiError(error) && error.status === 401) {
      router.replace('/institute/login');
    }
  }, [error, router]);

  if (isApiError(error) && error.status === 401) return null;

  if (isLoading && !data) {
    return (
      <Card className="p-6">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="mt-4 h-10 w-20" />
        <Skeleton className="mt-5 h-8 w-full" />
      </Card>
    );
  }

  if (!data) return null;

  return (
    <StatCard
      title="Programs"
      total={data.pending + data.approved + data.rejected}
      icon={Layers3}
      href="/institute/programs"
      breakdown={[
        { label: 'Pending', count: data.pending, status: 'pending' },
        { label: 'Approved', count: data.approved, status: 'approved' },
        { label: 'Rejected', count: data.rejected, status: 'rejected' },
      ]}
      className="md:col-span-2 xl:col-span-1"
    />
  );
}
