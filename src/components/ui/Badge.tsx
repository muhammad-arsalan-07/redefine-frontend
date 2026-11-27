import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type BadgeVariant =
  'lavender' | 'gold' | 'navy' | 'success' | 'warn' | 'danger' | 'info' | 'neutral';

const variantClasses: Record<BadgeVariant, string> = {
  lavender: 'bg-lavender-100 text-navy-900',
  gold: 'bg-gold-100 text-navy-900',
  navy: 'bg-navy-900 text-white',
  success: 'bg-success/10 text-success',
  warn: 'bg-warn/10 text-warn',
  danger: 'bg-danger/10 text-danger',
  info: 'bg-info/10 text-info',
  neutral: 'bg-surface text-muted',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ variant = 'lavender', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide uppercase',
        variantClasses[variant],
        className,
      )}
      {...props}
    />
  );
}
