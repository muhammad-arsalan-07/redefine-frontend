'use client';

import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { cn } from '@/lib/utils';
import type { AdminListState, AdminListStatus, AdminPageSize } from '@/lib/admin-list-state';
import type { RegistrationType } from '@/types/admin';
import { SearchInput } from './SearchInput';

interface FilterBarProps {
  state: AdminListState;
  statusOptions: { value: AdminListStatus; label: string }[];
  typeOptions?: { value: RegistrationType; label: string }[];
  onSearch: (value: string) => void;
  onStatus: (value: AdminListStatus | '') => void;
  onType?: (value: RegistrationType | '') => void;
  onDateRange: (from: string, to: string) => void;
  onLimit: (value: AdminPageSize) => void;
}

export function FilterBar({
  state,
  statusOptions,
  typeOptions,
  onSearch,
  onStatus,
  onType,
  onDateRange,
  onLimit,
}: FilterBarProps) {
  const showTypeFilter = Boolean(typeOptions && onType);

  return (
    <div
      className={cn(
        'grid gap-4 rounded-2xl border border-line bg-surface p-4 md:grid-cols-2 xl:items-end',
        showTypeFilter ? 'xl:grid-cols-7' : 'xl:grid-cols-6',
      )}
    >
      <div className="md:col-span-2 xl:col-span-2">
        <SearchInput value={state.search} onChange={onSearch} />
      </div>
      <Select
        label="Status"
        value={state.status}
        onChange={(event) => onStatus(event.target.value as AdminListStatus | '')}
      >
        <option value="">All statuses</option>
        {statusOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
      {showTypeFilter ? (
        <Select
          label="Type"
          value={state.registrationType}
          onChange={(event) => onType?.(event.target.value as RegistrationType | '')}
        >
          <option value="">All types</option>
          {typeOptions!.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      ) : null}
      <Input
        type="date"
        label="From"
        value={state.from}
        onChange={(event) => onDateRange(event.target.value, state.to)}
      />
      <Input
        type="date"
        label="To"
        value={state.to}
        onChange={(event) => onDateRange(state.from, event.target.value)}
      />
      <Select
        label="Rows per page"
        value={state.limit}
        onChange={(event) => onLimit(Number(event.target.value) as AdminPageSize)}
      >
        {[10, 25, 50].map((limit) => (
          <option key={limit} value={limit}>
            {limit}
          </option>
        ))}
      </Select>
    </div>
  );
}
