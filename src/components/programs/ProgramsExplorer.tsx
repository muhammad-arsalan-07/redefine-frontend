'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { RotateCcw } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { usePublicPrograms } from '@/hooks/usePublicPrograms';
import { filterPrograms } from '@/lib/programs';
import { ProgramFilterControls, ProgramFilterNoMatches } from './ProgramFilterControls';
import { ProgramGrid } from './ProgramGrid';

const NAME_DEBOUNCE_MS = 200;

type FilterKey = 'category' | 'location' | 'q';

function ProgramsExplorerSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="h-40 w-full rounded-2xl" />
      <Skeleton className="mt-8 h-5 w-56" />
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-96 w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

function normalizeSlug(value: string | null, options: Array<{ slug: string }>): string {
  if (!value || value === 'all') return 'all';
  return options.some((option) => option.slug === value) ? value : 'all';
}

export function ProgramsExplorer() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { programs, filterOptions, isLoading, error, retry } = usePublicPrograms();

  const rawCategory = searchParams.get('category') ?? 'all';
  const rawLocation = searchParams.get('location') ?? 'all';
  const urlName = searchParams.get('q') ?? searchParams.get('name') ?? '';

  const category = normalizeSlug(rawCategory, filterOptions.categories);
  const location = normalizeSlug(rawLocation, filterOptions.locations);

  const [nameInput, setNameInput] = useState(urlName);
  const [prevUrlName, setPrevUrlName] = useState(urlName);
  if (urlName !== prevUrlName) {
    setPrevUrlName(urlName);
    setNameInput(urlName);
  }

  const replaceParams = useCallback(
    (next: URLSearchParams) => {
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router],
  );

  const updateFilter = useCallback(
    (key: FilterKey, value: string) => {
      const next = new URLSearchParams(searchParams.toString());
      const normalized = value.trim();

      if (!normalized || normalized === 'all') next.delete(key);
      else next.set(key, normalized);

      // Canonical name parameter is q; drop legacy name if present.
      if (key === 'q') next.delete('name');

      replaceParams(next);
    },
    [replaceParams, searchParams],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (nameInput !== urlName) updateFilter('q', nameInput);
    }, NAME_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [nameInput, updateFilter, urlName]);

  // If a selected option disappears after refresh, or URL contains an unknown slug, reset it.
  useEffect(() => {
    if (isLoading) return;
    const next = new URLSearchParams(searchParams.toString());
    let changed = false;

    if (rawCategory !== 'all' && category === 'all') {
      next.delete('category');
      changed = true;
    }
    if (rawLocation !== 'all' && location === 'all') {
      next.delete('location');
      changed = true;
    }
    if (searchParams.has('name') && !searchParams.has('q')) {
      // Migrate legacy ?name= to ?q=.
      const legacy = searchParams.get('name')?.trim();
      next.delete('name');
      if (legacy) next.set('q', legacy);
      changed = true;
    }

    if (changed) replaceParams(next);
  }, [category, isLoading, location, rawCategory, rawLocation, replaceParams, searchParams]);

  const clearFilters = useCallback(() => {
    setNameInput('');
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  const filteredPrograms = useMemo(
    () => filterPrograms(programs, { category, location, name: urlName }),
    [category, location, programs, urlName],
  );

  const hasActiveFilters = category !== 'all' || location !== 'all' || urlName.trim() !== '';

  if (isLoading) {
    return <ProgramsExplorerSkeleton />;
  }

  if (error) {
    return (
      <Alert variant="danger" title="Unable to load programs">
        <p>We could not load programs right now. Please try again.</p>
        <Button type="button" variant="secondary" className="mt-4" onClick={retry}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Retry
        </Button>
      </Alert>
    );
  }

  if (programs.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
        <h2 className="font-heading text-xl font-bold text-navy-900">No programs available yet.</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Please check back soon for upcoming programs.
        </p>
      </div>
    );
  }

  return (
    <div>
      <ProgramFilterControls
        name={nameInput}
        onNameChange={setNameInput}
        category={category}
        onCategoryChange={(value) => updateFilter('category', value)}
        location={location}
        onLocationChange={(value) => updateFilter('location', value)}
        filterOptions={filterOptions}
        filteredCount={filteredPrograms.length}
        totalCount={programs.length}
        hasActiveFilters={hasActiveFilters}
        onClear={clearFilters}
      />

      <div className="mt-8">
        <ProgramGrid
          programs={filteredPrograms}
          priorityFirst
          emptyState={<ProgramFilterNoMatches onClear={clearFilters} />}
        />
      </div>
    </div>
  );
}
