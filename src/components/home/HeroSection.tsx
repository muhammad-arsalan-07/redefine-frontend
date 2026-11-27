'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import { buttonStyles } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { heroContent, heroVideo } from '@/data/home-hero';
import { shouldPlayHeroVideo } from '@/lib/hero-video';
import type { HeroVideoAvailability } from '@/types/home';

export interface HeroSectionProps {
  availability: HeroVideoAvailability;
}

interface NetworkInformation {
  saveData?: boolean;
}

/**
 * Homepage hero — CR-01.
 *
 * The poster image is always the LCP element. The video is attached only after
 * the first paint and only when a source exists for the viewport, the visitor
 * has not asked for reduced motion and Data Saver is off. A missing file never
 * produces a fake video; the poster and navy gradient carry the section.
 */
export function HeroSection({ availability }: HeroSectionProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [sourceReady, setSourceReady] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(false);
  const [useMobileSource, setUseMobileSource] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Attach the source only after hydration/first paint.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setSourceReady(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const viewportQuery = window.matchMedia(`(min-width: ${heroVideo.mobileBreakpoint}px)`);

    const evaluate = () => {
      const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
      const isDesktopViewport = viewportQuery.matches;

      setUseMobileSource(!isDesktopViewport);
      setVideoEnabled(
        shouldPlayHeroVideo({
          desktopAvailable: availability.desktop,
          mobileAvailable: availability.mobile,
          reducedMotion: motionQuery.matches,
          saveData: Boolean(connection?.saveData),
          isDesktopViewport,
        }),
      );
    };

    evaluate();
    motionQuery.addEventListener('change', evaluate);
    viewportQuery.addEventListener('change', evaluate);

    return () => {
      motionQuery.removeEventListener('change', evaluate);
      viewportQuery.removeEventListener('change', evaluate);
    };
  }, [availability.desktop, availability.mobile]);

  // Start playback once the element and its source are in the DOM.
  useEffect(() => {
    if (!videoEnabled || !sourceReady) return;
    const video = videoRef.current;
    if (!video) return;

    const attempt = video.play();
    if (attempt) void attempt.catch(() => setIsPlaying(false));
  }, [videoEnabled, sourceReady]);

  const togglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      const attempt = video.play();
      if (attempt) void attempt.catch(() => setIsPlaying(false));
    } else {
      video.pause();
    }
  };

  const showVideo = videoEnabled && sourceReady;
  const source = useMobileSource ? heroVideo.mobile : heroVideo.desktop;

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-[34rem] items-center overflow-hidden bg-navy-950 py-24 text-white md:min-h-[38rem]"
    >
      {availability.poster ? (
        <Image
          src={heroVideo.poster}
          alt=""
          aria-hidden="true"
          fill
          preload
          sizes="100vw"
          className="object-cover"
        />
      ) : null}

      {showVideo ? (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={availability.poster ? heroVideo.poster : undefined}
          aria-hidden="true"
          tabIndex={-1}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        >
          <source src={source.src} type={source.type} />
        </video>
      ) : null}

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-navy-950/85 via-navy-950/75 to-navy-950/95 md:bg-linear-to-r md:from-navy-950/95 md:via-navy-950/80 md:to-navy-900/35"
      />

      <Container className="relative z-10">
        <div className="max-w-2xl text-center md:text-left">
          {heroContent.logoInVideo ? (
            <div className="mx-auto mb-8 inline-flex rounded-2xl bg-white p-4 md:mx-0">
              <Logo variant="footer" />
            </div>
          ) : null}

          <p className="text-[0.8125rem] leading-tight font-semibold tracking-[0.16em] text-gold-500 uppercase">
            {heroContent.eyebrow}
          </p>
          <h1 id="hero-heading" className="mt-4 text-white">
            {heroContent.title}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-white/80 md:text-xl">
            {heroContent.lead}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
            <Link href={heroContent.primaryCta.href} className={buttonStyles({ size: 'lg' })}>
              {heroContent.primaryCta.label}
            </Link>
            <Link
              href={heroContent.secondaryCta.href}
              className={buttonStyles({
                variant: 'outline',
                size: 'lg',
                className: 'border-white text-white hover:bg-white hover:text-navy-900',
              })}
            >
              {heroContent.secondaryCta.label}
            </Link>
          </div>
        </div>
      </Container>

      {showVideo ? (
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={isPlaying ? heroContent.pauseLabel : heroContent.playLabel}
          aria-pressed={isPlaying}
          className="absolute right-4 bottom-4 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500 md:right-6 md:bottom-6"
        >
          {isPlaying ? (
            <Pause aria-hidden="true" className="h-5 w-5" />
          ) : (
            <Play aria-hidden="true" className="h-5 w-5" />
          )}
        </button>
      ) : null}
    </section>
  );
}
