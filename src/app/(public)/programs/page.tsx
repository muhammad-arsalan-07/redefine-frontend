import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ProgramsExplorer } from '@/components/programs/ProgramsExplorer';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Skeleton } from '@/components/ui/Skeleton';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'Programs',
  description: `Explore corporate training, coaching and development programs from ${siteConfig.name}. Search by name and filter by category or location.`,
  alternates: { canonical: '/programs' },
};

function ProgramsExplorerFallback() {
  return (
    <div>
      <Skeleton className="h-48 w-full rounded-2xl" />
      <Skeleton className="mt-8 h-5 w-56" />
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-96 w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export default function ProgramsPage() {
  return (
    <>
      <Section background="navy">
        <SectionHeading
          eyebrow="Programs"
          title="Explore Our Programs"
          lead="Browse the full RE-DEFINE catalogue by name, category or location."
          tone="dark"
          as="h1"
        />
      </Section>

      <Section background="white">
        <Suspense fallback={<ProgramsExplorerFallback />}>
          <ProgramsExplorer />
        </Suspense>
      </Section>
    </>
  );
}
