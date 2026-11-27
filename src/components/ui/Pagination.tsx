'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface PaginationProps {
  page: number;
  totalPages: number;
  /** Render page links (server-friendly) instead of callback buttons. */
  getPageHref?: (page: number) => string;
  onPageChange?: (page: number) => void;
  label?: string;
  className?: string;
}

type PageItem = number | 'ellipsis';

function getPageItems(current: number, total: number): PageItem[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const pages = new Set<number>([1, total, current, current - 1, current + 1]);
  if (current <= 3) {
    pages.add(2);
    pages.add(3);
    pages.add(4);
  }
  if (current >= total - 2) {
    pages.add(total - 1);
    pages.add(total - 2);
    pages.add(total - 3);
  }

  const sorted = [...pages].filter((value) => value >= 1 && value <= total).sort((a, b) => a - b);
  const items: PageItem[] = [];

  sorted.forEach((value, index) => {
    const previous = sorted[index - 1];
    if (previous !== undefined && value - previous > 1) items.push('ellipsis');
    items.push(value);
  });

  return items;
}

const baseItemClasses =
  'inline-flex h-10 min-w-10 items-center justify-center rounded-lg px-3 text-sm font-semibold transition';

export function Pagination({
  page,
  totalPages,
  getPageHref,
  onPageChange,
  label = 'Pagination',
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const safePage = Math.min(Math.max(page, 1), totalPages);
  const items = getPageItems(safePage, totalPages);
  const hasPrevious = safePage > 1;
  const hasNext = safePage < totalPages;

  const renderControl = (
    target: number,
    content: ReactNode,
    ariaLabel: string,
    disabled: boolean,
  ) => {
    const classes = cn(
      baseItemClasses,
      'gap-1 border border-line text-navy-900',
      disabled
        ? 'cursor-not-allowed opacity-50'
        : 'hover:bg-lavender-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
    );

    if (disabled) {
      return (
        <span aria-disabled="true" aria-label={ariaLabel} className={classes}>
          {content}
        </span>
      );
    }

    if (getPageHref) {
      return (
        <Link href={getPageHref(target)} aria-label={ariaLabel} className={classes}>
          {content}
        </Link>
      );
    }

    return (
      <button
        type="button"
        aria-label={ariaLabel}
        onClick={() => onPageChange?.(target)}
        className={classes}
      >
        {content}
      </button>
    );
  };

  return (
    <nav aria-label={label} className={cn('flex items-center justify-center gap-2', className)}>
      {renderControl(
        safePage - 1,
        <>
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />
          <span className="sr-only sm:not-sr-only">Previous</span>
        </>,
        'Previous page',
        !hasPrevious,
      )}

      {items.map((item, index) =>
        item === 'ellipsis' ? (
          <span key={`ellipsis-${index}`} aria-hidden="true" className="px-1 text-sm text-muted">
            …
          </span>
        ) : (
          <LinkOrButton
            key={item}
            pageNumber={item}
            currentPage={safePage}
            getPageHref={getPageHref}
            onPageChange={onPageChange}
          />
        ),
      )}

      {renderControl(
        safePage + 1,
        <>
          <span className="sr-only sm:not-sr-only">Next</span>
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </>,
        'Next page',
        !hasNext,
      )}
    </nav>
  );
}

interface LinkOrButtonProps {
  pageNumber: number;
  currentPage: number;
  getPageHref?: (page: number) => string;
  onPageChange?: (page: number) => void;
}

function LinkOrButton({ pageNumber, currentPage, getPageHref, onPageChange }: LinkOrButtonProps) {
  const isCurrent = pageNumber === currentPage;
  const classes = cn(
    baseItemClasses,
    isCurrent
      ? 'bg-navy-900 text-white'
      : 'border border-line text-navy-900 hover:bg-lavender-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
  );

  if (isCurrent) {
    return (
      <span
        aria-current="page"
        aria-label={`Page ${pageNumber}`}
        className={cn(classes, 'cursor-default')}
      >
        {pageNumber}
      </span>
    );
  }

  if (getPageHref) {
    return (
      <Link href={getPageHref(pageNumber)} aria-label={`Page ${pageNumber}`} className={classes}>
        {pageNumber}
      </Link>
    );
  }

  return (
    <button
      type="button"
      aria-label={`Page ${pageNumber}`}
      onClick={() => onPageChange?.(pageNumber)}
      className={classes}
    >
      {pageNumber}
    </button>
  );
}
