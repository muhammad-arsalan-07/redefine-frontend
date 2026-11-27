import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface DetailFieldProps {
  label: string;
  value: ReactNode;
  multiline?: boolean;
  className?: string;
}

export function DetailField({ label, value, multiline = false, className }: DetailFieldProps) {
  return (
    <div className={cn('min-w-0', className)}>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt>
      <dd
        className={cn(
          'mt-1 break-words whitespace-pre-wrap text-sm text-ink',
          multiline && 'leading-relaxed',
        )}
      >
        {value ?? '—'}
      </dd>
    </div>
  );
}
