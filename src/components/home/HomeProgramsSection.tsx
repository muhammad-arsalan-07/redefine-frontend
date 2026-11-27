'use client';

import { RotateCcw } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { usePublicPrograms } from '@/hooks/usePublicPrograms';
import { HomePrograms } from './HomePrograms';

function HomeProgramsSkeleton() {
  return (
    <div className="mt-10" aria-hidden="true">
      <Skeleton className="h-40 w-full rounded-2xl" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-96 w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export function HomeProgramsSection() {
  const { programs, filterOptions, isLoading, error, retry } = usePublicPrograms();

  if (isLoading) return <HomeProgramsSkeleton />;

  if (error) {
    return (
      <div className="mt-10">
        <Alert variant="danger" title="Unable to load programs">
          <p>We could not load programs right now. Please try again.</p>
          <Button type="button" variant="secondary" className="mt-4" onClick={retry}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Retry
          </Button>
        </Alert>
      </div>
    );
  }

  if (programs.length === 0) {
    return (
      <div className="mt-10 rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
        <h2 className="font-heading text-xl font-bold text-navy-900">No programs available yet.</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Please check back soon for upcoming programs.
        </p>
      </div>
    );
  }

  return <HomePrograms programs={programs} filterOptions={filterOptions} />;
}
