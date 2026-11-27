'use client';

import { useMemo, useState } from 'react';
import {
  ProgramFilterControls,
  ProgramFilterNoMatches,
} from '@/components/programs/ProgramFilterControls';
import { ProgramGrid } from '@/components/programs/ProgramGrid';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { filterPrograms } from '@/lib/programs';
import type { PublicProgram, PublicProgramFilterOptions } from '@/types/program';

const NAME_DEBOUNCE_MS = 200;

export interface HomeProgramsProps {
  programs: PublicProgram[];
  filterOptions: PublicProgramFilterOptions;
}

function normalizeSlug(value: string, options: Array<{ slug: string }>): string {
  if (value === 'all') return 'all';
  return options.some((option) => option.slug === value) ? value : 'all';
}

export function HomePrograms({ programs, filterOptions }: HomeProgramsProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('all');
  const [location, setLocation] = useState('all');
  const debouncedName = useDebouncedValue(name, NAME_DEBOUNCE_MS);

  const effectiveCategory = normalizeSlug(category, filterOptions.categories);
  const effectiveLocation = normalizeSlug(location, filterOptions.locations);

  const filteredPrograms = useMemo(
    () =>
      filterPrograms(programs, {
        name: debouncedName,
        category: effectiveCategory,
        location: effectiveLocation,
      }),
    [debouncedName, effectiveCategory, effectiveLocation, programs],
  );

  const hasActiveFilters =
    name.trim() !== '' || effectiveCategory !== 'all' || effectiveLocation !== 'all';
  const locationsUnavailable = filterOptions.locations.length === 0;

  const clearFilters = () => {
    setName('');
    setCategory('all');
    setLocation('all');
  };

  return (
    <Section id="programs" background="white">
      <SectionHeading
        eyebrow="Programs"
        title="Explore our programs"
        lead="Search by name, category or location to find the right program."
      />

      <div className="mt-10">
        <ProgramFilterControls
          name={name}
          onNameChange={setName}
          category={effectiveCategory}
          onCategoryChange={setCategory}
          location={effectiveLocation}
          onLocationChange={setLocation}
          filterOptions={filterOptions}
          filteredCount={filteredPrograms.length}
          totalCount={programs.length}
          hasActiveFilters={hasActiveFilters}
          onClear={clearFilters}
          locationsUnavailable={locationsUnavailable}
        />
      </div>

      <div className="mt-8">
        <ProgramGrid
          programs={filteredPrograms}
          emptyState={<ProgramFilterNoMatches onClear={clearFilters} />}
        />
      </div>
    </Section>
  );
}
