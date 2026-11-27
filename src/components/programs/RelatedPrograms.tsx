import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { PublicProgram } from '@/types/program';
import { ProgramGrid } from './ProgramGrid';

export interface RelatedProgramsProps {
  programs: PublicProgram[];
  categoryName?: string;
}

export function RelatedPrograms({ programs, categoryName }: RelatedProgramsProps) {
  if (programs.length === 0) return null;

  return (
    <Section background="lavender">
      <SectionHeading
        eyebrow="Keep exploring"
        title={categoryName ? `More ${categoryName}` : 'Related programs'}
      />
      <ProgramGrid programs={programs} className="mt-10" />
    </Section>
  );
}
