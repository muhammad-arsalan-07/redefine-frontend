'use client';

import { Select } from '@/components/ui/Select';
import type { ApplicationStatus, ContactMessageStatus } from '@/types/admin';

interface StatusSelectProps {
  value: ApplicationStatus | ContactMessageStatus;
  onChange: (status: ApplicationStatus | ContactMessageStatus) => void;
  kind?: 'application' | 'message';
  disabled?: boolean;
}

const APPLICATION_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
];
const MESSAGE_OPTIONS: { value: ContactMessageStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'handled', label: 'Handled' },
];

export function StatusSelect({
  value,
  onChange,
  kind = 'application',
  disabled = false,
}: StatusSelectProps) {
  const options = kind === 'message' ? MESSAGE_OPTIONS : APPLICATION_OPTIONS;

  return (
    <Select
      label={kind === 'message' ? 'Message status' : 'Application status'}
      value={value}
      disabled={disabled}
      onChange={(event) =>
        onChange(event.target.value as ApplicationStatus | ContactMessageStatus)
      }
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </Select>
  );
}
