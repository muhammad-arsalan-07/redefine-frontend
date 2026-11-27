'use client';

import { RotateCcw, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { PublicProgramFilterOptions } from '@/types/program';

export interface ProgramFilterControlsProps {
  name: string;
  onNameChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  location: string;
  onLocationChange: (value: string) => void;
  filterOptions: PublicProgramFilterOptions;
  filteredCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
  onClear: () => void;
  /** When true, location options are unavailable and the control is disabled. */
  locationsUnavailable?: boolean;
}

export function ProgramFilterControls({
  name,
  onNameChange,
  category,
  onCategoryChange,
  location,
  onLocationChange,
  filterOptions,
  filteredCount,
  totalCount,
  hasActiveFilters,
  onClear,
  locationsUnavailable = false,
}: ProgramFilterControlsProps) {
  const categoryOptions = [
    { value: 'all', label: 'All categories' },
    ...filterOptions.categories.map((item) => ({ value: item.slug, label: item.name })),
  ];
  const locationOptions = [
    { value: 'all', label: 'All locations' },
    ...filterOptions.locations.map((item) => ({ value: item.slug, label: item.name })),
  ];

  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <div className="grid gap-4 md:grid-cols-3">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-navy-900">Program name</span>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted"
            />
            <Input
              value={name}
              onChange={(event) => onNameChange(event.target.value)}
              placeholder="Search by name"
              className="pl-9"
              aria-label="Program name"
              autoComplete="off"
            />
          </div>
        </label>

        <Select
          label="Category"
          value={category}
          onChange={(event) => onCategoryChange(event.target.value)}
        >
          {categoryOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        <div>
          <Select
            label="Location"
            value={location}
            onChange={(event) => onLocationChange(event.target.value)}
            disabled={locationsUnavailable}
          >
            {locationOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
          {locationsUnavailable ? (
            <p className="mt-2 text-xs text-muted">Location details coming soon</p>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <p className="text-sm text-muted" aria-live="polite">
          Showing {filteredCount} of {totalCount} programs
        </p>
        {hasActiveFilters ? (
          <Button type="button" variant="ghost" onClick={onClear}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Clear filters
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export function ProgramFilterNoMatches({ onClear }: { onClear: () => void }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-surface px-6 py-14 text-center">
      <h2 className="font-heading text-xl font-bold text-navy-900">No programs match your filters</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Try a different search term or clear filters.
      </p>
      <Button type="button" variant="secondary" className="mt-5" onClick={onClear}>
        Clear filters
      </Button>
    </div>
  );
}
