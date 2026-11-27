import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Layers, RefreshCcw } from 'lucide-react';
import type { AboutExperience } from '@/types/about';

export interface ExperienceCardProps {
  experience: AboutExperience;
}

export function ExperienceCard({ experience }: ExperienceCardProps) {
  return (
    <Card className="h-full">
      <div className="flex items-start gap-4">
        <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gold-100 text-navy-900">
          {experience.ocm ? (
            <RefreshCcw aria-hidden="true" className="h-6 w-6" />
          ) : (
            <Layers aria-hidden="true" className="h-6 w-6" />
          )}
        </span>
        <div>
          <h3 className="font-heading text-lg font-bold text-navy-900">{experience.title}</h3>
          <p className="mt-1 text-sm font-semibold text-indigo-600">{experience.organization}</p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-muted">{experience.scope}</p>
      {experience.ocm ? <Badge variant="gold">Organizational Change Management</Badge> : null}
    </Card>
  );
}
