import { describe, expect, it } from 'vitest';
import { calendarContent } from '@/data/calendar';
import { resolveCalendarState } from './calendar';

describe('resolveCalendarState', () => {
  it('renders a real download link when the PDF exists', () => {
    expect(resolveCalendarState(true, false)).toEqual({
      status: 'download',
      href: calendarContent.href,
      downloadName: calendarContent.downloadName,
    });
  });

  it('includes a readable file size in the download state', () => {
    expect(resolveCalendarState(true, false, 176_495)).toEqual({
      status: 'download',
      href: calendarContent.href,
      downloadName: calendarContent.downloadName,
      sizeLabel: 'PDF, 172 KB',
    });
    expect(resolveCalendarState(true, false, 2_500_000)).toMatchObject({
      sizeLabel: 'PDF, 2.4 MB',
    });
    expect(resolveCalendarState(true, false, 0)).toEqual({
      status: 'download',
      href: calendarContent.href,
      downloadName: calendarContent.downloadName,
    });
  });

  it('hides the section in production when the PDF is missing', () => {
    expect(resolveCalendarState(false, false)).toEqual({ status: 'hidden' });
  });

  it('shows the pending state in placeholder mode when the PDF is missing', () => {
    expect(resolveCalendarState(false, true)).toEqual({ status: 'pending' });
  });
});
