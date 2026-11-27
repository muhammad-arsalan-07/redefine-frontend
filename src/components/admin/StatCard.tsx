import Link from 'next/link';
import type { ComponentType } from 'react';
import { ArrowRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from './StatusBadge';
import { cn } from '@/lib/utils';

export interface StatusCountItem {
  label: string;
  count: number;
  status: string;
}

export interface StatCardProps {
  title: string;
  total: number;
  icon: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  href: string;
  breakdown: StatusCountItem[];
  className?: string;
}

export function StatCard({
  title,
  total,
  icon: Icon,
  href,
  breakdown,
  className,
}: StatCardProps) {
  return (
    <Card className={cn('flex flex-col justify-between transition hover:shadow-md', className)}>
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900/5 text-navy-900">
              <Icon aria-hidden="true" className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">{title}</h3>
          </div>
          <Link
            href={href}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 transition hover:text-indigo-700"
            aria-label={`View all ${title}`}
          >
            <span>View all</span>
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4">
          <div className="flex items-baseline gap-2">
            <span className="font-heading text-4xl font-bold text-navy-900">{total}</span>
            <span className="text-sm text-muted">total submissions</span>
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-line pt-4">
        <p className="mb-2 text-xs font-medium text-muted">Breakdown by status</p>
        <div className="flex flex-wrap items-center gap-2">
          {breakdown.map((item) => (
            <div
              key={item.status}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-ink"
            >
              <StatusBadge status={item.status} className="px-1.5 py-0.5 text-[10px]" />
              <span className="font-semibold text-navy-900">{item.count}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
