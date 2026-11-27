import { Building2, User } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import type { RegistrationType } from '@/types/admin';

/**
 * Small badge that distinguishes an individual trainer from an institute
 * application (CR-02). Legacy documents are treated as individual by the API.
 */
export function RegistrationTypeBadge({ type }: { type: RegistrationType }) {
  const isInstitute = type === 'institute';
  const Icon = isInstitute ? Building2 : User;

  return (
    <Badge variant={isInstitute ? 'info' : 'neutral'}>
      <Icon aria-hidden="true" className="h-3 w-3" />
      {isInstitute ? 'Institute' : 'Individual'}
    </Badge>
  );
}
