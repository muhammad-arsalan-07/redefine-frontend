import type { Metadata } from 'next';
import { CtaBanner } from '@/components/home';
import { AboutHero, AchievementList, ExperienceCard, PhilosophyCallout } from '@/components/about';
import { expertise } from '@/data/expertise';
import {
  aboutAchievements,
  aboutExperience,
  aboutExpertise,
  aboutIntro,
  aboutPhilosophy,
  aboutPhilosophySection,
  aboutExperiences,
  whyWorkWith,
  whyWorkWithPoints,
} from '@/data/about';
import { getIcon } from '@/lib/icons';
import { aboutMetadata, organizationJsonLd, personJsonLd } from '@/lib/seo';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';

const personStructuredData = JSON.stringify(personJsonLd()).replace(/</g, '\\u003c');
const organizationStructuredData = JSON.stringify(organizationJsonLd()).replace(/</g, '\\u003c');

export const metadata: Metadata = aboutMetadata;

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: personStructuredData }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: organizationStructuredData }}
      />

      <AboutHero />

      <Section background="lavender">
        <div className="max-w-3xl">
          <SectionHeading eyebrow={aboutIntro.eyebrow} title={aboutIntro.title} />
          <div className="mt-8 space-y-6">
            {aboutIntro.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-base leading-relaxed text-ink">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </Section>

      <Section background="white">
        <div className="max-w-5xl">
          <SectionHeading
            eyebrow={aboutExperience.eyebrow}
            title={aboutExperience.title}
            lead={aboutExperience.lead}
          />
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {aboutExperiences.map((experience) => (
              <ExperienceCard key={experience.id} experience={experience} />
            ))}
          </div>
        </div>
      </Section>

      <Section background="navy">
        <SectionHeading
          eyebrow={aboutExpertise.eyebrow}
          title={aboutExpertise.title}
          lead={aboutExpertise.lead}
          tone="dark"
        />
        <ul role="list" className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {expertise.map((item) => {
            const Icon = getIcon(item.icon);

            return (
              <li key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gold-100 text-navy-900">
                  <Icon aria-hidden="true" className="h-6 w-6" />
                </span>
                <h3 className="mt-5 font-heading text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/75">{item.description}</p>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section background="lavender">
        <div className="max-w-5xl">
          <SectionHeading
            eyebrow={aboutAchievements.eyebrow}
            title={aboutAchievements.title}
            lead={aboutAchievements.lead}
          />
          <div className="mt-12">
            <AchievementList />
          </div>
        </div>
      </Section>

      <Section background="navy">
        <div className="max-w-3xl">
          <SectionHeading
            eyebrow={aboutPhilosophySection.eyebrow}
            title={aboutPhilosophySection.title}
            tone="dark"
          />
          <div className="mt-10">
            <PhilosophyCallout quote={aboutPhilosophy.quote} />
          </div>
        </div>
      </Section>

      <Section background="white">
        <div className="max-w-5xl">
          <SectionHeading
            eyebrow={whyWorkWith.eyebrow}
            title={whyWorkWith.title}
            lead={whyWorkWith.lead}
          />
          <ul role="list" className="mt-12 grid gap-6 md:grid-cols-3">
            {whyWorkWithPoints.map((point) => (
              <li key={point.id} className="rounded-2xl border border-line bg-white p-6 shadow-sm">
                <h3 className="font-heading text-lg font-bold text-navy-900">{point.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{point.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <CtaBanner />
    </>
  );
}
