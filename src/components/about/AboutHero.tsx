import Image from 'next/image';
import { User } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Section } from '@/components/ui/Section';
import { aboutHero } from '@/data/about';
import { showPlaceholders } from '@/lib/placeholders';

export function AboutHero() {
  const { eyebrow, name, role, statement, lead, photo } = aboutHero;
  const isPlaceholder = photo.isPlaceholder === true;
  const showPlaceholderBadge = isPlaceholder && showPlaceholders();

  return (
    <Section
      background="navy"
      id="about-hero"
      container={false}
      className="relative isolate overflow-hidden bg-navy-900 py-10 sm:py-12 md:py-12 lg:py-16 xl:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-24 h-80 w-80 rounded-full lg:top-1/2 lg:right-[-8rem] lg:h-[34rem] lg:w-[34rem] lg:-translate-y-1/2"
        style={{
          background:
            'radial-gradient(circle, rgba(91, 95, 239, 0.3) 0%, rgba(91, 95, 239, 0) 70%)',
        }}
      />

      <Container className="relative z-10 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-y-0 lg:grid-cols-12 lg:gap-x-12 xl:gap-x-14">
          <div className="max-w-[40rem] lg:col-span-7">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-block h-[3px] w-7 shrink-0 rounded-full bg-gold-500"
              />
              <p className="text-xs font-semibold tracking-[0.14em] text-gold-500 uppercase sm:text-sm">
                {eyebrow}
              </p>
            </div>

            <h1
              id="about-hero-heading"
              className="mt-4 max-w-[40rem] font-heading text-2xl leading-[1.12] font-bold tracking-tight text-white text-balance sm:text-4xl lg:text-[2.75rem] xl:text-[3rem]"
            >
              {statement}
            </h1>

            <p className="mt-5 max-w-[36rem] text-base leading-relaxed text-white/80 sm:text-lg">
              {lead}
            </p>
          </div>

          <div className="lg:col-span-5 lg:flex lg:justify-end">
            <figure
              className="relative mt-6 flex w-fit items-center gap-3 overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-3 pr-5 sm:mt-7 lg:mt-0 lg:aspect-square lg:w-[320px] lg:rounded-3xl lg:bg-linear-to-br lg:from-white/10 lg:to-white/5 lg:p-0 lg:pr-0 lg:shadow-[0_24px_60px_rgba(7,20,42,0.45)] xl:w-[340px]"
            >
              {isPlaceholder ? (
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 sm:h-16 sm:w-16 lg:absolute lg:top-[38%] lg:left-1/2 lg:h-28 lg:w-28 lg:-translate-x-1/2 lg:-translate-y-1/2">
                  <User aria-hidden="true" className="h-8 w-8 text-gold-500 lg:h-12 lg:w-12" />
                </span>
              ) : (
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-white/15 bg-white/10 sm:h-16 sm:w-16 lg:absolute lg:inset-0 lg:h-auto lg:w-auto lg:rounded-none">
                  <Image
                    src={photo.src}
                    alt={name}
                    fill
                    sizes="(min-width: 1024px) 21rem, 4rem"
                    className="object-cover object-top"
                    preload
                  />
                </span>
              )}

              {showPlaceholderBadge ? (
                <span className="absolute top-2 right-2 z-10 rounded-full border border-white/15 bg-navy-950/70 px-2.5 py-1 text-[0.625rem] font-semibold tracking-[0.14em] text-white/80 uppercase">
                  Placeholder
                </span>
              ) : null}

              <figcaption className="min-w-0 pr-14 lg:absolute lg:inset-x-0 lg:bottom-0 lg:bg-linear-to-t lg:from-navy-950/80 lg:to-transparent lg:px-3 lg:pb-5 lg:pt-10 lg:pr-3 xl:px-5 xl:pr-5">
                <p className="font-heading text-base font-semibold text-white lg:text-lg">{name}</p>
                <p className="mt-0.5 text-xs leading-snug text-white/70 lg:mt-1 lg:text-[0.8125rem]">
                  {role}
                </p>
              </figcaption>
            </figure>
          </div>
        </div>
      </Container>
    </Section>
  );
}
