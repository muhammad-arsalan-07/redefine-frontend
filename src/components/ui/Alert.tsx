import type { HTMLAttributes, ReactNode } from 'react';
import { CircleCheck, CircleX, Info, TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/utils';

export type AlertVariant = 'info' | 'success' | 'warn' | 'danger';

const variantConfig: Record<
  AlertVariant,
  { icon: typeof Info; classes: string; iconClasses: string }
> = {
  info: {
    icon: Info,
    classes: 'border-info/20 bg-info/5',
    iconClasses: 'text-info',
  },
  success: {
    icon: CircleCheck,
    classes: 'border-success/20 bg-success/5',
    iconClasses: 'text-success',
  },
  warn: {
    icon: TriangleAlert,
    classes: 'border-warn/20 bg-warn/5',
    iconClasses: 'text-warn',
  },
  danger: {
    icon: CircleX,
    classes: 'border-danger/20 bg-danger/5',
    iconClasses: 'text-danger',
  },
};

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
}

export function Alert({ variant = 'info', title, className, children, ...props }: AlertProps) {
  const { icon: Icon, classes, iconClasses } = variantConfig[variant];

  return (
    <div
      role={variant === 'danger' ? 'alert' : 'status'}
      className={cn('flex gap-3 rounded-xl border p-4 text-sm text-ink', classes, className)}
      {...props}
    >
      <Icon aria-hidden="true" className={cn('mt-0.5 h-5 w-5 shrink-0', iconClasses)} />
      <div className="space-y-1">
        {title ? <p className="font-semibold text-navy-900">{title}</p> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}
