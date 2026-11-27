import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
}

export function Card({ interactive = false, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-line bg-white p-6 shadow-sm',
        interactive &&
          'transition duration-200 ease-out hover:-translate-y-1 hover:border-indigo-600/30 hover:shadow-lg motion-reduce:transform-none',
        className,
      )}
      {...props}
    />
  );
}
