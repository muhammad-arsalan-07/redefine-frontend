import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { getProgramImageUrl } from '@/lib/programs';
import { cn } from '@/lib/utils';
import type { PublicProgram } from '@/types/program';
import { ProgramSchedule } from './ProgramSchedule';

export interface ProgramCardProps {
  program: PublicProgram;
  /** Use only for the first card in the initial viewport. */
  priority?: boolean;
  className?: string;
}

export function ProgramCard({ program, priority = false, className }: ProgramCardProps) {
  const href = `/programs/${program.slug}`;
  const location = program.location?.name?.trim();

  return (
    <Card
      interactive
      className={cn('group relative flex h-full flex-col overflow-hidden p-0', className)}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-navy-900">
        <Image
          src={getProgramImageUrl(program)}
          alt={program.title}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="object-cover transition duration-300 ease-out group-hover:scale-105 motion-reduce:transform-none"
          priority={priority}
          loading={priority ? undefined : 'lazy'}
        />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <Badge variant="lavender" className="w-fit">
          {program.category.name}
        </Badge>
        <h3 className="mt-4 font-heading text-xl leading-snug font-bold text-navy-900">
          <Link
            href={href}
            className="transition after:absolute after:inset-0 after:content-[''] hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {program.title}
          </Link>
        </h3>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{program.shortDescription}</p>

        {location ? (
          <ul aria-label="Delivery locations" className="mt-4 flex flex-wrap gap-1.5">
            <li>
              <Badge variant="neutral" className="normal-case tracking-normal">
                {location}
              </Badge>
            </li>
          </ul>
        ) : null}

        <ProgramSchedule program={program} />

        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600">
          View details
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </span>
      </div>
    </Card>
  );
}
