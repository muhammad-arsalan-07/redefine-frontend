import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { heroContent } from '@/data/home-hero';
import { HeroSection } from './HeroSection';

interface MatchMediaOptions {
  reducedMotion?: boolean;
  desktopViewport?: boolean;
}

function stubMatchMedia({ reducedMotion = false, desktopViewport = true }: MatchMediaOptions = {}) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query.includes('prefers-reduced-motion') ? reducedMotion : desktopViewport,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

function stubMediaPlayback() {
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLMediaElement) {
    Object.defineProperty(this, 'paused', { configurable: true, get: () => false });
    this.dispatchEvent(new Event('play'));
    return Promise.resolve();
  });

  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (this: HTMLMediaElement) {
    Object.defineProperty(this, 'paused', { configurable: true, get: () => true });
    this.dispatchEvent(new Event('pause'));
  });
}

const available = { desktop: true, mobile: true, poster: true };

async function flushAnimationFrame() {
  await act(async () => {
    await new Promise<void>((resolve) => {
      window.requestAnimationFrame(() => resolve());
    });
  });
}

describe('HeroSection', () => {
  beforeEach(() => {
    stubMediaPlayback();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    delete (navigator as Navigator & { connection?: unknown }).connection;
  });

  it('renders one h1, both CTAs and an accessible autoplay video', async () => {
    stubMatchMedia();

    const { container } = render(<HeroSection availability={available} />);

    expect(
      screen.getByRole('heading', { level: 1, name: heroContent.title }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: heroContent.primaryCta.label })).toHaveAttribute(
      'href',
      '#programs',
    );
    expect(screen.getByRole('link', { name: heroContent.secondaryCta.label })).toHaveAttribute(
      'href',
      '/contact',
    );

    await waitFor(() => expect(container.querySelector('video')).toBeInTheDocument());
    const video = container.querySelector('video')!;
    expect(video).toHaveAttribute('autoplay');
    expect(video).toHaveAttribute('loop');
    expect(video).toHaveAttribute('playsinline');
    expect(video).not.toHaveAttribute('controls');
    expect(video).toHaveAttribute('aria-hidden', 'true');
    expect(video.muted).toBe(true);

    await waitFor(() =>
      expect(screen.getByRole('button', { name: heroContent.pauseLabel })).toHaveAttribute(
        'aria-pressed',
        'true',
      ),
    );
  });

  it('shows only the poster when the desktop source is missing', async () => {
    stubMatchMedia();

    const { container } = render(
      <HeroSection availability={{ desktop: false, mobile: true, poster: true }} />,
    );

    await flushAnimationFrame();

    expect(container.querySelector('video')).toBeNull();
    expect(container.querySelector('img')).not.toBeNull();
    expect(
      screen.queryByRole('button', { name: heroContent.pauseLabel }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });

  it('shows only the poster when reduced motion is enabled', async () => {
    stubMatchMedia({ reducedMotion: true });

    const { container } = render(<HeroSection availability={available} />);

    await flushAnimationFrame();

    expect(container.querySelector('video')).toBeNull();
    expect(container.querySelector('img')).not.toBeNull();
  });

  it('shows only the poster when Data Saver is on', async () => {
    stubMatchMedia();
    Object.defineProperty(navigator, 'connection', {
      configurable: true,
      value: { saveData: true },
    });

    const { container } = render(<HeroSection availability={available} />);

    await flushAnimationFrame();

    expect(container.querySelector('video')).toBeNull();
  });

  it('does not use the mobile layout without a mobile source', async () => {
    stubMatchMedia({ desktopViewport: false });

    const { container } = render(
      <HeroSection availability={{ desktop: true, mobile: false, poster: true }} />,
    );

    await flushAnimationFrame();

    expect(container.querySelector('video')).toBeNull();
  });

  it('toggles playback with the pause/play button', async () => {
    stubMatchMedia();

    render(<HeroSection availability={available} />);

    const pauseButton = await screen.findByRole('button', { name: heroContent.pauseLabel });
    fireEvent.click(pauseButton);

    await waitFor(() =>
      expect(screen.getByRole('button', { name: heroContent.playLabel })).toHaveAttribute(
        'aria-pressed',
        'false',
      ),
    );

    fireEvent.click(screen.getByRole('button', { name: heroContent.playLabel }));

    await waitFor(() =>
      expect(screen.getByRole('button', { name: heroContent.pauseLabel })).toBeInTheDocument(),
    );
  });

  it('does not render the logo lockup while logoInVideo is off', () => {
    stubMatchMedia();

    render(<HeroSection availability={available} />);

    expect(screen.queryByRole('link', { name: /home/i })).not.toBeInTheDocument();
  });
});
