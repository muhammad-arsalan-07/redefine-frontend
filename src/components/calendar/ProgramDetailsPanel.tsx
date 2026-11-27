import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  getMonthLabel,
  parseDateKey,
  type DateKey,
} from '@/lib/calendar/dates';
import {
  getNextProgramMonth,
  getProgramDateKeys,
  getProgramsForMonth,
  type ProgramDayIndex,
  type ProgramMonth,
} from '@/lib/calendar/programs';
import {
  formatProgramDate,
  formatProgramPrice,
  formatProgramTime,
} from '@/lib/programs';
import type { PublicProgram } from '@/types/program';

const LOCALE = 'en-GB';

function formatSelectedDate(dateKey: DateKey): string {
  const date = parseDateKey(dateKey);
  if (date === null) return dateKey;

  return new Intl.DateTimeFormat(LOCALE, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function getSpanLabel(program: PublicProgram, dateKey: DateKey): string | undefined {
  const keys = getProgramDateKeys(program);
  const position = keys.indexOf(dateKey);
  if (position === -1 || keys.length < 2) return undefined;
  return `Day ${position + 1} of ${keys.length}`;
}

interface FactProps {
  label: string;
  value: string;
}

function Fact({ label, value }: FactProps) {
  return (
    <div>
      <dt className="font-semibold text-navy-900">{label}</dt>
      <dd className="text-muted">{value}</dd>
    </div>
  );
}

export interface ProgramDetailsPanelProps {
  year: number;
  month: number;
  programs: PublicProgram[];
  dayIndex: ProgramDayIndex;
  selectedKey: DateKey | null;
  onGoToMonth: (month: ProgramMonth) => void;
}

export function ProgramDetailsPanel({
  year,
  month,
  programs,
  dayIndex,
  selectedKey,
  onGoToMonth,
}: ProgramDetailsPanelProps) {
  const monthLabel = getMonthLabel(year, month, LOCALE);
  const selectedPrograms = selectedKey === null ? [] : (dayIndex.get(selectedKey) ?? []);
  const showingSelection = selectedKey !== null;
  const visiblePrograms = showingSelection
    ? selectedPrograms
    : getProgramsForMonth(dayIndex, year, month);

  return (
    <Card className="p-4 sm:p-6 lg:sticky lg:top-24 lg:self-start">
      <h2 className="font-heading text-xl font-bold text-navy-900 sm:text-2xl">
        {showingSelection
          ? `Programs on ${formatSelectedDate(selectedKey as DateKey)}`
          : `Programs in ${monthLabel} ${year}`}
      </h2>

      {visiblePrograms.length > 0 ? (
        <ul className="mt-5 space-y-4">
          {visiblePrograms.map((program) => {
            const date = formatProgramDate(program.startDate);
            const time = formatProgramTime(program.startTime);
            const location = program.location?.name?.trim();
            const price = formatProgramPrice(program.price, program.currency);
            const duration = getProgramDateKeys(program).length;
            const spanLabel = showingSelection
              ? getSpanLabel(program, selectedKey as DateKey)
              : undefined;

            return (
              <li key={program.id} className="rounded-xl border border-line bg-surface p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="font-heading text-base leading-snug font-bold text-navy-900 sm:text-lg">
                    <Link
                      href={`/programs/${program.slug}`}
                      className="hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    >
                      {program.title}
                    </Link>
                  </h3>
                  <Badge variant="lavender" className="normal-case tracking-normal">
                    {program.category.name}
                  </Badge>
                </div>

                {spanLabel ? (
                  <p className="mt-2 text-xs font-semibold text-indigo-600">{spanLabel}</p>
                ) : null}

                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  {date ? <Fact label="Starts" value={date} /> : null}
                  {time ? <Fact label="Time" value={time} /> : null}
                  {location ? <Fact label="Location" value={location} /> : null}
                  {typeof program.totalSeats === 'number' ? (
                    <Fact label="Total seats" value={String(program.totalSeats)} />
                  ) : null}
                  {duration > 0 ? (
                    <Fact label="Duration" value={`${duration} ${duration === 1 ? 'day' : 'days'}`} />
                  ) : null}
                  {price ? <Fact label="Price" value={price} /> : null}
                </dl>

                <Link
                  href={`/programs/${program.slug}`}
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  View details
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </li>
            );
          })}
        </ul>
      ) : selectedKey !== null ? (
        <p className="mt-5 text-sm leading-relaxed text-muted">
          No programs are scheduled on this day.
        </p>
      ) : (
        <div className="mt-5">
          <p className="text-sm leading-relaxed text-muted">
            No programs are scheduled in {monthLabel} {year}.
          </p>
          {(() => {
            const next = getNextProgramMonth(programs, year, month);
            return next ? (
              <Button
                variant="secondary"
                size="sm"
                className="mt-4"
                onClick={() => onGoToMonth(next)}
              >
                Go to {getMonthLabel(next.year, next.month, LOCALE)} {next.year}
              </Button>
            ) : (
              <p className="mt-3 text-sm leading-relaxed text-muted">
                No upcoming programs are scheduled yet.
              </p>
            );
          })()}
        </div>
      )}
    </Card>
  );
}
