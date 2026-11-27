'use client';

import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  delay?: number;
}

export function SearchInput(props: SearchInputProps) {
  return <SearchInputField key={props.value} {...props} />;
}

function SearchInputField({ value, onChange, delay = 300 }: SearchInputProps) {
  const [inputValue, setInputValue] = useState(value);

  useEffect(() => {
    if (inputValue === value) return;
    const timer = window.setTimeout(() => onChange(inputValue), delay);
    return () => window.clearTimeout(timer);
  }, [delay, inputValue, onChange, value]);

  return (
    <div className="w-full">
      <label htmlFor="admin-list-search" className="mb-1.5 block text-sm font-medium text-navy-900">
        Search
      </label>
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        />
        <input
          id="admin-list-search"
          type="search"
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          placeholder="Search submissions"
          className="h-12 w-full rounded-xl border border-line bg-white pl-10 pr-4 text-base text-ink shadow-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/25"
        />
      </div>
    </div>
  );
}
