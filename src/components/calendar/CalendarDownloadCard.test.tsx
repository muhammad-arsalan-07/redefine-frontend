import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { calendarContent } from '@/data/calendar';
import { resolveCalendarState } from '@/lib/calendar';
import { CalendarDownloadCard } from './CalendarDownloadCard';

const stateWithSize = resolveCalendarState(true, false, 176_495);

describe('CalendarDownloadCard', () => {
  it('renders the real PDF link with filename, aria-label, title, body and size', () => {
    render(<CalendarDownloadCard state={stateWithSize} />);

    const link = screen.getByRole('link', { name: calendarContent.cardAriaLabel });
    expect(link).toHaveAttribute('href', calendarContent.href);
    expect(link).toHaveAttribute('download', calendarContent.downloadName);
    expect(link).toHaveTextContent(calendarContent.cardDownloadLabel);
    expect(link).toHaveClass('bg-gold-500', 'h-12');
    expect(
      screen.getByRole('heading', { level: 2, name: calendarContent.cardTitle }),
    ).toBeInTheDocument();
    expect(screen.getByText(calendarContent.body)).toBeInTheDocument();
    expect(screen.getByText('PDF, 172 KB')).toBeInTheDocument();
  });

  it('uses a slim desktop row and a full-width mobile button', () => {
    render(<CalendarDownloadCard state={stateWithSize} />);

    const link = screen.getByRole('link', { name: calendarContent.cardAriaLabel });
    expect(link.closest('[class*="md:flex-row"]')).not.toBeNull();
    expect(link.parentElement).toHaveClass('w-full', 'md:w-auto');
    expect(link).toHaveClass('w-full', 'md:w-auto');
  });

  it('omits the file size when it cannot be read', () => {
    render(<CalendarDownloadCard state={resolveCalendarState(true, false)} />);

    expect(screen.queryByText(/^PDF, /)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: calendarContent.cardAriaLabel })).toBeInTheDocument();
  });

  it('renders a disabled button and the pending badge in placeholder mode', () => {
    render(<CalendarDownloadCard state={{ status: 'pending' }} />);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    const button = screen.getByRole('button', { name: calendarContent.cardAriaLabel });
    expect(button).toBeDisabled();
    expect(button).toHaveClass('w-full', 'md:w-auto');
    expect(screen.getByText(calendarContent.pendingLabel)).toBeInTheDocument();
  });

  it('renders nothing when the PDF is missing in production', () => {
    const { container } = render(<CalendarDownloadCard state={{ status: 'hidden' }} />);

    expect(container).toBeEmptyDOMElement();
  });
});
