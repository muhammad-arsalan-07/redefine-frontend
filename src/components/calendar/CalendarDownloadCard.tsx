import { FileText } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { calendarContent } from '@/data/calendar';
import type { CalendarState } from '@/lib/calendar';
import { cn } from '@/lib/utils';
import { CalendarDownloadButton } from './CalendarDownloadButton';

export interface CalendarDownloadCardProps {
  state: CalendarState;
  className?: string;
}

/** Slim, responsive PDF download row between the Calendar heading and grid. */
export function CalendarDownloadCard({ state, className }: CalendarDownloadCardProps) {
  if (state.status === 'hidden') return null;

  return (
    <Card className={cn('p-4 sm:p-6', className)}>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-6">
        <div className="flex min-w-0 items-start gap-4">
          <span
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold-100 text-navy-900"
          >
            <FileText className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <h2 className="font-heading text-lg leading-tight font-bold text-navy-900 sm:text-xl">
              {calendarContent.cardTitle}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-muted">{calendarContent.body}</p>
            {state.status === 'download' && state.sizeLabel ? (
              <p className="mt-2 text-xs font-medium text-muted">{state.sizeLabel}</p>
            ) : null}
          </div>
        </div>

        <div className="flex w-full flex-col items-stretch gap-3 md:w-auto md:items-end">
          <CalendarDownloadButton
            state={state}
            label={calendarContent.cardDownloadLabel}
            ariaLabel={calendarContent.cardAriaLabel}
            size="md"
            fullWidthOnMobile
          />
        </div>
      </div>
    </Card>
  );
}
