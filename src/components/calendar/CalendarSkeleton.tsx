import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';

/** Mirrors the two-column calendar layout while the client shell mounts/loads. */
export function CalendarSkeleton() {
  return (
    <div role="status" className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Card className="p-2 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Skeleton className="h-8 w-44" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-11 w-11" />
            <Skeleton className="h-11 w-20" />
            <Skeleton className="h-11 w-11" />
          </div>
        </div>
        <div className="mt-4 grid grid-cols-7 gap-0 border-b border-line pb-2 sm:mt-6 sm:gap-1">
          {Array.from({ length: 7 }, (_, index) => (
            <Skeleton key={`weekday-${index}`} className="mx-auto h-4 w-8" />
          ))}
        </div>
        <div className="mt-2 space-y-0 sm:mt-1 sm:space-y-1">
          {Array.from({ length: 6 }, (_, week) => (
            <div key={`week-${week}`} className="grid grid-cols-7 gap-0 sm:gap-1">
              {Array.from({ length: 7 }, (_, day) => (
                <Skeleton
                  key={`day-${week}-${day}`}
                  className="h-11 w-full rounded-lg sm:h-16 lg:h-20"
                />
              ))}
            </div>
          ))}
        </div>
      </Card>
      <Card className="p-4 sm:p-6">
        <Skeleton className="h-7 w-52" />
        <div className="mt-6 space-y-4">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={`item-${index}`} className="rounded-xl border border-line bg-surface p-4">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="mt-3 h-4 w-1/2" />
              <Skeleton className="mt-3 h-4 w-2/3" />
            </div>
          ))}
        </div>
      </Card>
      <span className="sr-only">Loading calendar.</span>
    </div>
  );
}
