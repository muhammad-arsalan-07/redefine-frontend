import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProgramDetail } from '@/components/programs/ProgramDetail';
import { RelatedPrograms } from '@/components/programs/RelatedPrograms';
import { Section } from '@/components/ui/Section';
import { Skeleton } from '@/components/ui/Skeleton';
import { fetchPublicProgramBySlug, fetchPublicProgramsCached } from '@/lib/api/public-programs.server';
import { getProgramImageUrl, getRelatedPrograms } from '@/lib/programs';

interface ProgramPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProgramPageProps): Promise<Metadata> {
  const { slug } = await params;
  const program = await fetchPublicProgramBySlug(slug).catch(() => null);

  if (!program) {
    return {
      title: 'Program not found',
      description: 'The requested program could not be found.',
      robots: { index: false, follow: false },
    };
  }

  return {
    title: program.title,
    description: program.shortDescription || program.description.slice(0, 160),
    alternates: { canonical: `/programs/${program.slug}` },
    openGraph: {
      title: program.title,
      description: program.shortDescription,
      images: [{ url: getProgramImageUrl(program) }],
    },
  };
}

function ProgramPageFallback() {
  return (
    <Section background="white">
      <div className="space-y-4">
        <Skeleton className="h-5 w-56" />
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-6 w-full max-w-2xl" />
        <Skeleton className="mt-8 aspect-[16/9] w-full rounded-2xl" />
      </div>
    </Section>
  );
}

export async function ProgramPageContent({ params }: ProgramPageProps) {
  const { slug } = await params;
  const program = await fetchPublicProgramBySlug(slug).catch(() => null);

  if (!program) {
    notFound();
  }

  const programs = await fetchPublicProgramsCached().catch(() => []);
  const related = getRelatedPrograms(programs, program.slug);

  return (
    <>
      <Section background="white">
        <ProgramDetail program={program} />
      </Section>
      <RelatedPrograms programs={related} categoryName={program.category.name} />
    </>
  );
}

export default function ProgramPage({ params }: ProgramPageProps) {
  return (
    <Suspense fallback={<ProgramPageFallback />}>
      <ProgramPageContent params={params} />
    </Suspense>
  );
}
