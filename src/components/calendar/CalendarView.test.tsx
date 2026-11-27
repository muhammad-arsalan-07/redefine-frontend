import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  useCalendarPrograms,
  type UseCalendarProgramsResult,
} from '@/hooks/useCalendarPrograms';
import { buildDayIndex } from '@/lib/calendar/programs';
import type { PublicProgram } from '@/types/program';
import { CalendarView } from './CalendarView';

vi.mock('@/hooks/useCalendarPrograms', () => ({
  useCalendarPrograms: vi.fn(),
}));

const hook = vi.mocked(useCalendarPrograms);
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

const fixtures = {
  today: program({ id: 'today', title: 'Today Session', startDate: TODAY_KEY }),
  morning: program({ id: 'morning', title: 'Leadership Lab', startDate: '2026-12-14' }),
  afternoon: program({
    id: 'afternoon',
    slug: 'negotiation-skills',
    title: 'Negotiation Skills',
    startDate: '2026-12-14T00:00:00.000Z',
    startTime: '14:00',
    totalDays: 2,
    totalSeats: 30,
    price: 2500,
  }),
  past: program({ id: 'past', title: 'Past Workshop', startDate: '2026-12-05' }),
  span: program({
    id: 'span',
    title: 'Year-End Intensive',
    startDate: '2026-12-30',
    totalDays: 3,
  }),
  january: program({
    id: 'january',
    title: 'January Program',
    startDate: '2027-01-15',
  }),
};

const defaultPrograms = [
  fixtures.today,
  fixtures.morning,
  fixtures.afternoon,
  fixtures.past,
  fixtures.span,
  fixtures.january,
];

function mockCalendar(
  programs: PublicProgram[] = defaultPrograms,
  overrides: Partial<UseCalendarProgramsResult> = {},
) {
  hook.mockReturnValue({
    programs,
    dayIndex: buildDayIndex(programs),
    isLoading: false,
    error: undefined,
    retry: vi.fn(),
    ...overrides,
  });
}

function renderCalendar(
  programs: PublicProgram[] = defaultPrograms,
  overrides: Partial<UseCalendarProgramsResult> = {},
) {
  mockCalendar(programs, overrides);
  return render(<CalendarView />);
}

function liveText(): string {
  return document.querySelector('[aria-live="polite"]')?.textContent ?? '';
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-10T12:00:00.000Z'));
  hook.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('CalendarView', () => {
  it('starts on the client-computed month, navigates across a year boundary and returns to today', () => {
    renderCalendar();

    expect(
      screen.getByRole('heading', { level: 2, name: 'December 2026' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'January 2027' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'February 2027' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'January 2027' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Today' }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'December 2026' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Programs on .*10 December 2026/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: '10 December 2026, 1 program' }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('does not call the data hook again when the month changes', () => {
    renderCalendar();
    expect(hook).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next month' }));

    expect(hook).toHaveBeenCalledTimes(1);
  });

  it('exposes accessible day names, aria-current and inert non-program days', () => {
    renderCalendar();

    expect(
      screen.getByRole('button', { name: '10 December 2026, 1 program' }),
    ).toHaveAttribute('aria-current', 'date');
    const emptyDay = screen.getByRole('gridcell', { name: '11 December 2026' });
    expect(within(emptyDay).queryByRole('button')).not.toBeInTheDocument();
    expect(
      screen.getByRole('gridcell', { name: '14 December 2026, 2 programs' }),
    ).toBeInTheDocument();
    expect(liveText()).toContain('December 2026. 5 programs scheduled.');
  });

  it('selects and clears a day, and fills the details panel', () => {
    renderCalendar();
    const day = screen.getByRole('button', {
      name: '14 December 2026, 2 programs',
    });

    fireEvent.click(day);
    expect(
      screen.getByRole('heading', { name: /Programs on .*14 December 2026/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Leadership Lab' })).toHaveAttribute(
      'href',
      '/programs/program-one',
    );
    expect(screen.getByRole('link', { name: 'Negotiation Skills' })).toHaveAttribute(
      'href',
      '/programs/negotiation-skills',
    );
    expect(screen.getByText('9:00 AM')).toBeInTheDocument();
    expect(screen.getByText('2:00 PM')).toBeInTheDocument();
    expect(screen.getAllByText('Karachi')).toHaveLength(2);
    expect(
      screen.getAllByText('Total seats').map((label) => label.nextElementSibling?.textContent),
    ).toEqual(['20', '30']);
    expect(screen.getByText('2 days')).toBeInTheDocument();
    expect(screen.getByText('PKR 1,000')).toBeInTheDocument();
    expect(screen.getByText('PKR 2,500')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'View details' })).toHaveLength(2);
    expect(liveText()).toContain('14 December 2026: 2 programs selected.');

    fireEvent.click(day);
    expect(
      screen.getByRole('heading', { level: 2, name: 'December 2026' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Programs in December 2026' }),
    ).toBeInTheDocument();
  });

  it('lists month programs with dates when nothing is selected', () => {
    renderCalendar();

    expect(
      screen.getByRole('heading', { level: 2, name: 'Programs in December 2026' }),
    ).toBeInTheDocument();
    expect(screen.getByText('5 Dec 2026')).toBeInTheDocument();
    expect(screen.getAllByText('14 Dec 2026')).toHaveLength(2);
    expect(screen.getByText('30 Dec 2026')).toBeInTheDocument();
    expect(screen.queryByText('15 Jan 2027')).not.toBeInTheDocument();
  });

  it('shows the span position on both sides of a month boundary', () => {
    renderCalendar();

    fireEvent.click(
      screen.getByRole('button', { name: '31 December 2026, 1 program' }),
    );
    expect(screen.getByText('Day 2 of 3')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
    fireEvent.click(screen.getByRole('button', { name: '1 January 2027, 1 program' }));
    expect(screen.getByText('Day 3 of 3')).toBeInTheDocument();
  });

  it('supports Enter and Space activation on program days', () => {
    renderCalendar();
    const day = screen.getByRole('button', {
      name: '14 December 2026, 2 programs',
    });

    fireEvent.keyDown(day, { key: 'Enter' });
    expect(
      screen.getByRole('heading', { name: /Programs on .*14 December 2026/ }),
    ).toBeInTheDocument();

    fireEvent.keyDown(day, { key: ' ' });
    expect(
      screen.getByRole('heading', { level: 2, name: 'Programs in December 2026' }),
    ).toBeInTheDocument();
  });

  it('shows skeleton while the shared data is loading', () => {
    renderCalendar([], { isLoading: true });

    expect(screen.getByRole('status')).toHaveTextContent('Loading calendar.');
    expect(screen.queryByRole('grid')).not.toBeInTheDocument();
  });

  it('shows an error alert with a working retry action', () => {
    const retry = vi.fn();
    renderCalendar(defaultPrograms, { error: new Error('offline'), retry });

    expect(
      screen.getByText("We couldn't load the program calendar."),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it('shows the overall empty state when there are no programs', () => {
    renderCalendar([]);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Programs in December 2026' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('No programs are scheduled in December 2026.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('No upcoming programs are scheduled yet.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /program/ })).not.toBeInTheDocument();
  });

  it('offers a next-program action for an empty month', () => {
    renderCalendar([fixtures.january]);

    expect(
      screen.getByText('No programs are scheduled in December 2026.'),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Go to January 2027' }));

    expect(
      screen.getByRole('heading', { level: 2, name: 'January 2027' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'January Program' }),
    ).toBeInTheDocument();
    expect(liveText()).toContain('January 2027. 1 program scheduled.');
  });

  it('guards a selected day without programs', () => {
    renderCalendar([fixtures.january]);

    fireEvent.click(screen.getByRole('button', { name: 'Today' }));
    expect(
      screen.getByRole('heading', { name: /Programs on .*10 December 2026/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('No programs are scheduled on this day.'),
    ).toBeInTheDocument();
  });
});
