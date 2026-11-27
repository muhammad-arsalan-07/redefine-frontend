import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { calendarContent } from '@/data/calendar';
import { CalendarDownload } from './CalendarDownload';

describe('CalendarDownload', () => {
  it('renders a real download link with the approved filename and aria-label', () => {
    render(
      <CalendarDownload
        state={{
          status: 'download',
          href: calendarContent.href,
          downloadName: calendarContent.downloadName,
        }}
      />,
    );

    const link = screen.getByRole('link', { name: calendarContent.ariaLabel });

    expect(link).toHaveAttribute('href', calendarContent.href);
    expect(link).toHaveAttribute('download', calendarContent.downloadName);
    expect(link).toHaveTextContent(calendarContent.downloadLabel);
    expect(screen.getByText(calendarContent.title)).toBeInTheDocument();
    expect(screen.getByText(calendarContent.body)).toBeInTheDocument();
  });

  it('uses the compact heading size with the description right below it', () => {
    render(
      <CalendarDownload
        state={{
          status: 'download',
          href: calendarContent.href,
          downloadName: calendarContent.downloadName,
        }}
      />,
    );

    const heading = screen.getByRole('heading', { level: 2, name: calendarContent.title });

    expect(heading).toHaveClass('text-lg', 'sm:text-xl', 'leading-tight', 'font-semibold');
    expect(screen.getByText(calendarContent.body)).toHaveClass('mt-1', 'text-sm');
  });

  it('shows a disabled button and a pending badge when the PDF is missing', () => {
    render(<CalendarDownload state={{ status: 'pending' }} />);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: calendarContent.ariaLabel })).toBeDisabled();
    expect(screen.getByText(calendarContent.pendingLabel)).toBeInTheDocument();
  });

  it('renders nothing when the PDF is missing in production', () => {
    const { container } = render(<CalendarDownload state={{ status: 'hidden' }} />);

    expect(container).toBeEmptyDOMElement();
  });
});
