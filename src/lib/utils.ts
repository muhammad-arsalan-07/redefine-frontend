import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merge conditional class names and resolve Tailwind conflicts. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

const DEFAULT_DATE_FORMAT: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
};

/**
 * Format an ISO date (or Date/number) for display. Invalid values return an
 * em dash instead of throwing so a bad API value cannot break a page.
 */
export function formatDate(
  value: string | number | Date,
  options: Intl.DateTimeFormatOptions = DEFAULT_DATE_FORMAT,
  locale = 'en-GB',
): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(locale, options).format(date);
}
