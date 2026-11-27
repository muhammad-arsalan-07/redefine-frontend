import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { calendarContent } from '@/data/calendar';
import CalendarPage, { metadata } from './page';

vi.mock('@/components/calendar/CalendarView', () => ({
  CalendarView: () => <div data-testid="calendar-view" />,
}));

vi.mock('@/lib/public-assets', () => ({
  getCalendarPdfInfo: vi.fn(() => ({ available: true, sizeBytes: 176_495 })),
}));

describe('Calendar page shell', () => {
  it('renders the heading, download card and interactive calendar in order', () => {
    const { container } = render(<CalendarPage />);

    expect(screen.getAllByRole('heading')).toHaveLength(2);
    expect(screen.getByRole('heading', { level: 1, name: 'Calendar' })).toBeInTheDocument();
    expect(
      screen.getByText('Browse upcoming RE-DEFINE programs by date.'),
    ).toHaveClass('text-muted');
    expect(
      screen.getByRole('heading', { level: 2, name: calendarContent.cardTitle }),
    ).toBeInTheDocument();
    expect(screen.getByText('PDF, 172 KB')).toBeInTheDocument();

    const download = screen.getByRole('link', { name: calendarContent.cardAriaLabel });
    const calendar = screen.getByTestId('calendar-view');
    expect(download).toHaveAttribute('href', calendarContent.href);
    expect(download).toHaveAttribute('download', calendarContent.downloadName);
    expect(
      download.compareDocumentPosition(calendar) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(container.querySelectorAll('button')).toHaveLength(0);
  });

  it('uses indexable metadata without placeholder wording', () => {
    expect(metadata.title).toBe('Program Calendar | RE-DEFINE');
    expect(metadata.description).toBe(
      'Browse RE-DEFINE programs by date and download the 2026 OEP calendar.',
    );
    expect(metadata.robots).toBeUndefined();
    expect(metadata.description).not.toContain('Placeholder');
  });
});
