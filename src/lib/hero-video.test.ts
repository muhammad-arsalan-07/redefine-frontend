import { describe, expect, it } from 'vitest';
import { getHeroVideoSource, shouldPlayHeroVideo } from './hero-video';

const baseConditions = {
  desktopAvailable: true,
  mobileAvailable: true,
  reducedMotion: false,
  saveData: false,
  isDesktopViewport: true,
};

const sources = { desktop: '/videos/hero.mp4', mobile: '/videos/hero-mobile.mp4' };

describe('shouldPlayHeroVideo', () => {
  it('plays on desktop when the desktop source exists', () => {
    expect(shouldPlayHeroVideo(baseConditions)).toBe(true);
  });

  it('uses the mobile source below the breakpoint', () => {
    expect(shouldPlayHeroVideo({ ...baseConditions, isDesktopViewport: false })).toBe(true);
    expect(
      shouldPlayHeroVideo({ ...baseConditions, isDesktopViewport: false, desktopAvailable: false }),
    ).toBe(true);
  });

  it('does not play when the current viewport has no source', () => {
    expect(shouldPlayHeroVideo({ ...baseConditions, desktopAvailable: false })).toBe(false);
    expect(
      shouldPlayHeroVideo({ ...baseConditions, isDesktopViewport: false, mobileAvailable: false }),
    ).toBe(false);
  });

  it('never plays with reduced motion', () => {
    expect(shouldPlayHeroVideo({ ...baseConditions, reducedMotion: true })).toBe(false);
  });

  it('never plays when Data Saver is on', () => {
    expect(shouldPlayHeroVideo({ ...baseConditions, saveData: true })).toBe(false);
  });
});

describe('getHeroVideoSource', () => {
  it('returns the source for the current viewport', () => {
    expect(getHeroVideoSource(baseConditions, sources)).toBe(sources.desktop);
    expect(getHeroVideoSource({ ...baseConditions, isDesktopViewport: false }, sources)).toBe(
      sources.mobile,
    );
  });

  it('returns null whenever playback is disabled', () => {
    expect(getHeroVideoSource({ ...baseConditions, desktopAvailable: false }, sources)).toBeNull();
    expect(getHeroVideoSource({ ...baseConditions, reducedMotion: true }, sources)).toBeNull();
    expect(getHeroVideoSource({ ...baseConditions, saveData: true }, sources)).toBeNull();
  });
});
