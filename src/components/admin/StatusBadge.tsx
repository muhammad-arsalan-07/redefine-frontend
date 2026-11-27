import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import type { ApplicationStatus, ContactMessageStatus } from '@/types/admin';

export interface StatusBadgeProps {
  status: ApplicationStatus | ContactMessageStatus | string;
  className?: string;
}

interface StatusMeta {
  label: string;
  variant: BadgeVariant;
}

const statusConfig: Record<string, StatusMeta> = {
  pending: { label: 'Pending', variant: 'warn' },
  contacted: { label: 'Contacted', variant: 'info' },
  approved: { label: 'Approved', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'danger' },
  new: { label: 'New', variant: 'info' },
  handled: { label: 'Handled', variant: 'success' },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const normalizedKey = status.toLowerCase();
  const meta = statusConfig[normalizedKey] ?? {
    label: status.charAt(0).toUpperCase() + status.slice(1),
    variant: 'neutral' as BadgeVariant,
  };

  return (
    <Badge variant={meta.variant} className={className}>
      {meta.label}
    </Badge>
  );
}
