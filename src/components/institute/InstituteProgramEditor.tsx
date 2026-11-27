'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useSWR from 'swr';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { getInstituteProgram } from '@/lib/api/institute';
import { isApiError } from '@/lib/api/errors';
import { InstituteProgramForm } from './InstituteProgramForm';

/** Loads a single owned program for the edit route. */
export function InstituteProgramEditor({ id }: { id: string }) {
  const router = useRouter();
  const { data, error, isLoading, mutate } = useSWR(
    ['institute-program', id],
    () => getInstituteProgram(id),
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
      <div role="status" aria-label="Loading program" className="space-y-5">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger" title="Unable to load program">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span>{isApiError(error) ? error.message : 'Please try again.'}</span>
          <ButtonRetry onClick={() => void mutate()} />
        </div>
      </Alert>
    );
  }

  if (!data) return null;

  return <InstituteProgramForm program={data} />;
}

function ButtonRetry({ onClick }: { onClick: () => void }) {
  return (
    <Button type="button" size="sm" variant="outline" onClick={onClick}>
      Try again
    </Button>
  );
}
