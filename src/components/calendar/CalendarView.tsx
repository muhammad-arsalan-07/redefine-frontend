'use client';

/**
 * The shell waits for a client mount before reading "today", so server rendering
 * and hydration always agree. The data hook lives in the inner component: it
 * mounts once, and month changes stay in memory.
 */

import { useCallback, useRef, useState, useSyncExternalStore } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  useCalendarPrograms,
  type UseCalendarProgramsResult,
} from '@/hooks/useCalendarPrograms';
import {
  formatDateKey,
  getMonthLabel,
  getTodayKey,
  parseDateKey,
  type DateKey,
} from '@/lib/calendar/dates';
import {
  getProgramsForMonth,
  type ProgramMonth,
} from '@/lib/calendar/programs';
import { CalendarGrid } from './CalendarGrid';
import { CalendarSkeleton } from './CalendarSkeleton';
import { ProgramDetailsPanel } from './ProgramDetailsPanel';

const LOCALE = 'en-GB';

interface ReadyState {
  todayKey: DateKey;
  initialMonth: ProgramMonth;
}

type CalendarInteractiveProps = ReadyState & UseCalendarProgramsResult;

function CalendarData(props: ReadyState) {
  const data = useCalendarPrograms();
  return <CalendarInteractive {...props} {...data} />;
}

function monthFromDateKey(dateKey: DateKey): ProgramMonth | null {
  const date = parseDateKey(dateKey);
  if (date === null) return null;
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() };
}

function formatVisibleDate(dateKey: DateKey): string {
  const date = parseDateKey(dateKey);
  if (date === null) return dateKey;

  return new Intl.DateTimeFormat(LOCALE, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function monthPrefix(month: ProgramMonth): string {
  return formatDateKey(month.year, month.month, 1).slice(0, 7);
}

function subscribeToClientDate(): () => void {
  return () => {};
}

function getServerDateSnapshot(): ReadyState | null {
  return null;
}

function CalendarInteractive({
  todayKey,
  initialMonth,
  dayIndex,
  programs,
  isLoading,
  error,
  retry,
}: CalendarInteractiveProps) {
  const [viewMonth, setViewMonth] = useState<ProgramMonth>(initialMonth);
  const [selectedKey, setSelectedKey] = useState<DateKey | null>(null);

  if (isLoading) return <CalendarSkeleton />;

  if (error) {
    return (
      <Card className="p-4 sm:p-6">
        <Alert variant="danger" title="We couldn't load the program calendar.">
          <Button variant="secondary" size="sm" className="mt-2" onClick={retry}>
            Retry
          </Button>
        </Alert>
      </Card>
    );
  }

  const monthLabel = getMonthLabel(viewMonth.year, viewMonth.month, LOCALE);
  const monthPrograms = getProgramsForMonth(dayIndex, viewMonth.year, viewMonth.month);
  const selectedPrograms = selectedKey === null ? [] : (dayIndex.get(selectedKey) ?? []);
  const todayMonth = monthFromDateKey(todayKey) ?? initialMonth;

  const goToMonth = (next: ProgramMonth) => {
    setViewMonth(next);
    setSelectedKey((current) =>
      current !== null && current.startsWith(monthPrefix(next)) ? current : null,
    );
  };

  const shiftMonth = (delta: number) => {
    const position = viewMonth.year * 12 + viewMonth.month + delta;
    goToMonth({
      year: Math.floor(position / 12),
      month: ((position % 12) + 12) % 12,
    });
  };

  const toggleDay = (dateKey: DateKey) => {
    setSelectedKey((current) => (current === dateKey ? null : dateKey));
  };

  const goToToday = () => {
    setViewMonth(todayMonth);
    setSelectedKey(todayKey);
  };

  const liveMessage = selectedKey
    ? `${monthLabel} ${viewMonth.year}. ${formatVisibleDate(selectedKey)}: ${selectedPrograms.length} ${selectedPrograms.length === 1 ? 'program' : 'programs'} selected.`
    : `${monthLabel} ${viewMonth.year}. ${monthPrograms.length} ${monthPrograms.length === 1 ? 'program' : 'programs'} scheduled.`;

  return (
    <div>
      <p aria-live="polite" aria-atomic="true" className="sr-only">
        {liveMessage}
      </p>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <CalendarGrid
          year={viewMonth.year}
          month={viewMonth.month}
          dayIndex={dayIndex}
          todayKey={todayKey}
          selectedKey={selectedKey}
          onPreviousMonth={() => shiftMonth(-1)}
          onNextMonth={() => shiftMonth(1)}
          onToday={goToToday}
          onSelectDay={toggleDay}
        />
        <ProgramDetailsPanel
          year={viewMonth.year}
          month={viewMonth.month}
          programs={programs}
          dayIndex={dayIndex}
          selectedKey={selectedKey}
          onGoToMonth={goToMonth}
        />
      </div>
    </div>
  );
}

export function CalendarView() {
  const clientDate = useRef<ReadyState | null>(null);

  const getClientDateSnapshot = useCallback((): ReadyState | null => {
    const cached = clientDate.current;
    if (cached !== null) return cached;

    const todayKey = getTodayKey();
    const initialMonth = monthFromDateKey(todayKey);
    if (initialMonth === null) return null;

    clientDate.current = { todayKey, initialMonth };
    return clientDate.current;
  }, []);

  const ready = useSyncExternalStore(
    subscribeToClientDate,
    getClientDateSnapshot,
    getServerDateSnapshot,
  );

  if (ready === null) return <CalendarSkeleton />;
  return <CalendarData todayKey={ready.todayKey} initialMonth={ready.initialMonth} />;
}
