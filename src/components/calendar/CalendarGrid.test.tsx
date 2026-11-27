import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { formatDateKey } from '@/lib/calendar/dates';
import { buildDayIndex } from '@/lib/calendar/programs';
import type { PublicProgram } from '@/types/program';
import { CalendarGrid, type CalendarGridProps } from './CalendarGrid';

const TODAY_KEY = '2026-12-10';

function program(overrides: Partial<PublicProgram> = {}): PublicProgram {
  return {
    id: 'p1',
    slug: 'program-one',
    title: 'Program One',
    description: 'A full description for the program.',
    shortDescription: 'A short description.',
    category: { id: 'c1', name: 'Open Enrollment', slug: 'open-enrollment' },
    location: { id: 'l1', name: 'Karachi', slug: 'karachi' },
    startDate: '2026-12-14',
    startTime: '09:00',
    totalDays: 1,
    totalSeats: 20,
    price: 1000,
    currency: 'PKR',
    imageUrl: null,
    ...overrides,
  };
}

function renderGrid(
  overrides: Partial<CalendarGridProps> = {},
): ReturnType<typeof render> {
  const props: CalendarGridProps = {
    year: 2026,
    month: 11,
    dayIndex: buildDayIndex([]),
    todayKey: TODAY_KEY,
    selectedKey: null,
    onPreviousMonth: vi.fn(),
    onNextMonth: vi.fn(),
    onToday: vi.fn(),
    onSelectDay: vi.fn(),
    ...overrides,
  };

  return render(<CalendarGrid {...props} />);
}

describe('CalendarGrid', () => {
  it('places the first day correctly for a month starting on each weekday', () => {
    const monthsByWeekday = new Map<number, { year: number; month: number }>();
    for (let year = 2026; year <= 2027 && monthsByWeekday.size < 7; year += 1) {
      for (let month = 0; month < 12 && monthsByWeekday.size < 7; month += 1) {
        const weekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
        if (!monthsByWeekday.has(weekday)) monthsByWeekday.set(weekday, { year, month });
      }
    }
    expect(monthsByWeekday.size).toBe(7);

    for (const { year, month } of monthsByWeekday.values()) {
      const view = renderGrid({
        year,
        month,
        dayIndex: buildDayIndex([
          program({ id: 'first', startDate: formatDateKey(year, month, 1) }),
        ]),
      });

      const cells = screen.getAllByRole('gridcell');
      const programIndex = cells.findIndex(
        (cell) => within(cell).queryByRole('button') !== null,
      );
      const expectedIndex = (new Date(Date.UTC(year, month, 1)).getUTCDay() - 1 + 7) % 7;

      expect(programIndex).toBe(expectedIndex);
      expect(screen.getAllByRole('row')).toHaveLength(
        1 + cells.length / 7,
      );
      expect(cells.length / 7).toBeLessThanOrEqual(6);
      view.unmount();
    }
  });

  it('marks single and multiple program days and mutes past program days', () => {
    renderGrid({
      dayIndex: buildDayIndex([
        program({ id: 'today', startDate: TODAY_KEY }),
        program({ id: 'single', startDate: '2026-12-14' }),
        program({ id: 'past', startDate: '2026-12-05' }),
        program({ id: 'two-a', startDate: '2026-12-20' }),
        program({ id: 'two-b', startDate: '2026-12-20' }),
      ]),
    });

    const today = screen.getByRole('button', {
      name: '10 December 2026, 1 program',
    });
    expect(today).toHaveAttribute('aria-current', 'date');

    const single = screen.getByRole('button', {
      name: '14 December 2026, 1 program',
    });
    expect(within(single).getByText('Program One')).toBeInTheDocument();

    const multiple = screen.getByRole('button', {
      name: '20 December 2026, 2 programs',
    });
    expect(within(multiple).getByText('2')).toBeInTheDocument();

    const past = screen.getByRole('button', {
      name: '5 December 2026, 1 program',
    });
    expect(past.querySelector('[class*="bg-gold-600/60"]')).not.toBeNull();
    expect(within(past).queryByText('2')).not.toBeInTheDocument();
  });

  it('keeps days without programs inert', () => {
    renderGrid();

    expect(screen.getByRole('gridcell', { name: '11 December 2026' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '11 December 2026' })).not.toBeInTheDocument();
  });

  it('shows the selected day with navy styling and grid selection state', () => {
    renderGrid({
      dayIndex: buildDayIndex([program()]),
      selectedKey: '2026-12-14',
    });

    const cell = screen.getByRole('gridcell', {
      name: '14 December 2026, 1 program',
    });
    expect(cell).toHaveAttribute('aria-selected', 'true');
    expect(within(cell).getByRole('button')).toHaveClass('bg-navy-900');
  });

  it('spans a multi-day program across a month boundary', () => {
    const dayIndex = buildDayIndex([
      program({ id: 'span', startDate: '2026-12-30', totalDays: 3 }),
    ]);

    const december = renderGrid({ dayIndex });
    expect(
      screen.getByRole('button', { name: '30 December 2026, 1 program' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '31 December 2026, 1 program' }),
    ).toBeInTheDocument();
    december.unmount();

    renderGrid({ year: 2027, month: 0, dayIndex });
    expect(
      screen.getByRole('button', { name: '1 January 2027, 1 program' }),
    ).toBeInTheDocument();
  });

  it('selects a day by click, Enter and Space', () => {
    const onSelectDay = vi.fn();
    renderGrid({
      dayIndex: buildDayIndex([
        program({ id: 'a', startDate: '2026-12-14' }),
        program({ id: 'b', startDate: '2026-12-15' }),
      ]),
      onSelectDay,
    });

    fireEvent.click(screen.getByRole('button', { name: '14 December 2026, 1 program' }));
    fireEvent.keyDown(screen.getByRole('button', { name: '15 December 2026, 1 program' }), {
      key: 'Enter',
    });
    fireEvent.keyDown(screen.getByRole('button', { name: '15 December 2026, 1 program' }), {
      key: ' ',
    });

    expect(onSelectDay.mock.calls.map(([key]) => key)).toEqual([
      '2026-12-14',
      '2026-12-15',
      '2026-12-15',
    ]);
  });
});
