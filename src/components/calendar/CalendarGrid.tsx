import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { WEEK_STARTS_ON } from '@/lib/calendar/config';
import {
  formatDateKey,
  getMonthGrid,
  getMonthLabel,
  getWeekdayLabels,
  parseDateKey,
  type DateKey,
} from '@/lib/calendar/dates';
import { isPastDate, type ProgramDayIndex } from '@/lib/calendar/programs';
import { cn } from '@/lib/utils';

const LOCALE = 'en-GB';

function formatDayLabel(dateKey: DateKey): string {
  const date = parseDateKey(dateKey);
  if (date === null) return dateKey;

  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export interface CalendarGridProps {
  year: number;
  month: number;
  dayIndex: ProgramDayIndex;
  todayKey: DateKey;
  selectedKey: DateKey | null;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  onSelectDay: (dateKey: DateKey) => void;
}

interface DayCellProps {
  dateKey: DateKey;
  monthPrefix: string;
  programCount: number;
  singleProgramTitle?: string;
  todayKey: DateKey;
  isSelected: boolean;
  onSelectDay: (dateKey: DateKey) => void;
}

function DayCell({
  dateKey,
  monthPrefix,
  programCount,
  singleProgramTitle,
  todayKey,
  isSelected,
  onSelectDay,
}: DayCellProps) {
  const date = parseDateKey(dateKey);
  const dayNumber = date?.getUTCDate();
  const isOutsideMonth = !dateKey.startsWith(monthPrefix);
  const isToday = dateKey === todayKey;
  const isPast = isPastDate(dateKey, todayKey);
  const dateLabel = formatDayLabel(dateKey);
  const count = programCount;
  const accessibleName =
    count > 0
      ? `${dateLabel}, ${count} ${count === 1 ? 'program' : 'programs'}`
      : dateLabel;

  const toneClasses = cn(
    isOutsideMonth ? 'text-muted' : 'text-ink',
    isSelected && 'bg-navy-900 text-white',
    isToday && 'ring-2 ring-indigo-600 ring-offset-1',
  );
  const cellClasses = cn(
    'min-h-11 min-w-0 rounded-lg p-1 sm:min-h-16 sm:p-1.5 lg:min-h-20 lg:p-2',
    toneClasses,
  );

  if (count === 0) {
    return (
      <div
        role="gridcell"
        aria-label={accessibleName}
        aria-current={isToday ? 'date' : undefined}
        aria-selected={isSelected}
        className={cellClasses}
      >
        <span aria-hidden="true" className="block text-xs font-semibold sm:text-sm">
          {dayNumber}
        </span>
      </div>
    );
  }

  return (
    <div
      role="gridcell"
      aria-label={accessibleName}
      aria-current={isToday ? 'date' : undefined}
      aria-selected={isSelected}
      className={cn(cellClasses, 'p-0')}
    >
      <button
        type="button"
        aria-label={accessibleName}
        aria-current={isToday ? 'date' : undefined}
        aria-pressed={isSelected}
        onClick={() => onSelectDay(dateKey)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onSelectDay(dateKey);
          }
        }}
        className={cn(
          'flex min-h-11 w-full flex-col items-start justify-between rounded-lg p-1 text-left',
          'transition duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2',
          'focus-visible:outline-indigo-600 motion-reduce:transition-none',
          'sm:min-h-16 sm:p-1.5 lg:min-h-20 lg:p-2',
          isSelected ? 'bg-navy-900 text-white' : 'hover:bg-lavender-50',
          isToday && 'ring-2 ring-indigo-600 ring-offset-1',
          isOutsideMonth && 'opacity-50',
        )}
      >
        <span aria-hidden="true" className="text-xs font-semibold sm:text-sm">
          {dayNumber}
        </span>
        <span aria-hidden="true" className="mt-1 flex min-h-4 items-center gap-1">
          {count > 1 ? (
            <Badge
              variant={isPast ? 'neutral' : isSelected ? 'gold' : 'navy'}
              className="px-1.5 py-0 text-[10px] leading-none"
            >
              {count}
            </Badge>
          ) : (
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                isPast ? 'bg-gold-600/60' : 'bg-gold-500',
              )}
            />
          )}
        </span>
        {count === 1 && singleProgramTitle ? (
          <span aria-hidden="true" className="hidden w-full truncate text-[11px] lg:block">
            {singleProgramTitle}
          </span>
        ) : null}
      </button>
    </div>
  );
}

export function CalendarGrid({
  year,
  month,
  dayIndex,
  todayKey,
  selectedKey,
  onPreviousMonth,
  onNextMonth,
  onToday,
  onSelectDay,
}: CalendarGridProps) {
  const monthLabel = getMonthLabel(year, month, LOCALE);
  const weekdays = getWeekdayLabels(WEEK_STARTS_ON, LOCALE);
  const weeks = getMonthGrid(year, month, WEEK_STARTS_ON);
  const monthPrefix = formatDateKey(year, month, 1).slice(0, 7);

  return (
    <Card className="p-2 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-xl font-bold text-navy-900 sm:text-2xl">
          {monthLabel} {year}
        </h2>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="w-11 px-0"
            aria-label="Previous month"
            onClick={onPreviousMonth}
          >
            <ChevronLeft aria-hidden="true" className="h-5 w-5" />
          </Button>
          <Button variant="secondary" size="sm" onClick={onToday}>
            Today
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="w-11 px-0"
            aria-label="Next month"
            onClick={onNextMonth}
          >
            <ChevronRight aria-hidden="true" className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div role="grid" aria-label={`${monthLabel} ${year} calendar`} className="mt-4 sm:mt-6">
        <div role="row" className="grid grid-cols-7 gap-0 border-b border-line pb-2 sm:gap-1">
          {weekdays.map((weekday) => (
            <div
              role="columnheader"
              aria-label={weekday}
              key={weekday}
              className="min-w-0 truncate text-center text-[11px] font-semibold tracking-wide text-muted uppercase sm:text-xs"
            >
              {weekday}
            </div>
          ))}
        </div>
        {weeks.map((week, index) => (
          <div
            role="row"
            key={`${monthPrefix}-week-${index}`}
            className="grid grid-cols-7 gap-0 sm:gap-1"
          >
            {week.map((dateKey) => {
              const dayPrograms = dayIndex.get(dateKey) ?? [];
              return (
                <DayCell
                  key={dateKey}
                  dateKey={dateKey}
                  monthPrefix={monthPrefix}
                  programCount={dayPrograms.length}
                  singleProgramTitle={dayPrograms.length === 1 ? dayPrograms[0].title : undefined}
                  todayKey={todayKey}
                  isSelected={selectedKey === dateKey}
                  onSelectDay={onSelectDay}
                />
              );
            })}
          </div>
        ))}
      </div>
    </Card>
  );
}
