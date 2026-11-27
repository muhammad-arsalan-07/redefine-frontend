import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { PublicProgram } from '@/types/program';
import { ProgramCard } from './ProgramCard';

export interface ProgramGridProps {
  programs: PublicProgram[];
  /** Rendered when the list is empty; the caller owns the empty-state copy. */
  emptyState?: ReactNode;
  /** Mark the first card as a priority image (initial viewport only). */
  priorityFirst?: boolean;
  className?: string;
}

export function ProgramGrid({
  programs,
  emptyState = null,
  priorityFirst = false,
  className,
}: ProgramGridProps) {
  if (programs.length === 0) return <>{emptyState}</>;

  return (
    <ul role="list" className={cn('grid gap-6 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {programs.map((program, index) => (
        <li key={program.id} className="flex">
          <ProgramCard
            program={program}
            priority={priorityFirst && index === 0}
            className="w-full"
          />
        </li>
      ))}
    </ul>
  );
}
