import Image from 'next/image';
import Link from 'next/link';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/Button';
import { getProgramImageUrl } from '@/lib/programs';
import type { PublicProgram } from '@/types/program';
import { ProgramSchedule } from './ProgramSchedule';

export interface ProgramDetailProps {
  program: PublicProgram;
}

export function ProgramDetail({ program }: ProgramDetailProps) {
  const enquiryHref = `/contact?program=${encodeURIComponent(program.slug)}`;

  return (
    <article>
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="transition hover:text-indigo-600">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/programs" className="transition hover:text-indigo-600">
              Programs
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-medium text-navy-900">
            {program.title}
          </li>
        </ol>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <div>
          <Badge variant="lavender">{program.category.name}</Badge>
          <h1 className="mt-4 font-heading text-4xl font-bold tracking-tight text-navy-900 sm:text-5xl">
            {program.title}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted">{program.shortDescription}</p>

          <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl bg-navy-900">
            <Image
              src={getProgramImageUrl(program)}
              alt={program.title}
              fill
              priority
              sizes="(min-width: 1024px) 720px, 100vw"
              className="object-cover"
            />
          </div>

          <section aria-labelledby="program-overview" className="mt-10">
            <h2
              id="program-overview"
              className="font-heading text-2xl font-bold text-navy-900"
            >
              Overview
            </h2>
            <p className="mt-4 text-base leading-relaxed whitespace-pre-line text-muted">
              {program.description}
            </p>
          </section>
        </div>

        <aside className="rounded-2xl border border-line bg-surface p-6 lg:sticky lg:top-28">
          <h2 className="font-heading text-xl font-bold text-navy-900">Enquire about this program</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Share your goals and we will recommend the right format, cohort size and next steps.
          </p>
          <ProgramSchedule program={program} showHeading className="mt-6" />
          <Link href={enquiryHref} className={buttonStyles({ className: 'mt-6 w-full' })}>
            Enquire now
          </Link>
        </aside>
      </div>
    </article>
  );
}
