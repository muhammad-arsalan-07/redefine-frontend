/**
 * Pure hero-video decision helper — CR-01.
 *
 * The component reads browser capabilities, but the decision itself is kept
 * pure so every fallback path is unit-tested without a DOM.
 */
export interface HeroVideoConditions {
  desktopAvailable: boolean;
  mobileAvailable: boolean;
  reducedMotion: boolean;
  saveData: boolean;
  isDesktopViewport: boolean;
}

/**
 * Play only when a source exists for the current viewport and the visitor has
 * not asked for reduced motion or a data-saving experience.
 */
export function shouldPlayHeroVideo({
  desktopAvailable,
  mobileAvailable,
  reducedMotion,
  saveData,
  isDesktopViewport,
}: HeroVideoConditions): boolean {
  if (reducedMotion || saveData) return false;
  return isDesktopViewport ? desktopAvailable : mobileAvailable;
}

/** Pick the source that matches the current viewport, or null when unavailable. */
export function getHeroVideoSource(
  conditions: HeroVideoConditions,
  sources: { desktop: string; mobile: string },
): string | null {
  if (!shouldPlayHeroVideo(conditions)) return null;
  return conditions.isDesktopViewport ? sources.desktop : sources.mobile;
}
