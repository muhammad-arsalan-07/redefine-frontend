import {
  formatProgramDate,
  formatProgramPrice,
  formatProgramTime,
} from '@/lib/programs';
import { cn } from '@/lib/utils';
import type { PublicProgram } from '@/types/program';

export interface ProgramScheduleProps {
  program: PublicProgram;
  /** Detail pages use a titled block; cards render the same rows compactly. */
  showHeading?: boolean;
  className?: string;
}

/** Schedule fields from the public API, rendered only when actually present. */
export function ProgramSchedule({ program, showHeading = false, className }: ProgramScheduleProps) {
  const rows: Array<{ label: string; value: string }> = [];

  const date = formatProgramDate(program.startDate);
  const time = formatProgramTime(program.startTime);
  const price = formatProgramPrice(program.price, program.currency);
  const location = program.location?.name?.trim();

  if (date) rows.push({ label: 'Starts', value: date });
  if (time) rows.push({ label: 'Time', value: time });
  if (location) rows.push({ label: 'Location', value: location });
  if (typeof program.totalSeats === 'number') {
    rows.push({ label: 'Seats', value: String(program.totalSeats) });
  }
  if (typeof program.totalDays === 'number') {
    rows.push({
      label: 'Duration',
      value: `${program.totalDays} ${program.totalDays === 1 ? 'day' : 'days'}`,
    });
  }
  if (price) rows.push({ label: 'Price', value: price });

  if (rows.length === 0) return null;

  return (
    <div
      className={cn(
        showHeading
          ? 'mt-8 rounded-xl border border-line bg-surface p-5'
          : 'mt-4 border-t border-line pt-4',
        className,
      )}
    >
      {showHeading ? (
        <h2 className="font-heading text-lg font-bold text-navy-900">Program schedule</h2>
      ) : null}
      <dl
        aria-label="Program schedule"
        className={cn(
          'grid gap-x-4 gap-y-2',
          showHeading ? 'mt-4 grid-cols-2 text-sm' : 'grid-cols-2 text-xs',
        )}
      >
        {rows.map((row) => (
          <div key={row.label}>
            <dt className="font-semibold text-navy-900">{row.label}</dt>
            <dd className="text-muted">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
