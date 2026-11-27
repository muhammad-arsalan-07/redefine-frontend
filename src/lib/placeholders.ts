/**
 * Placeholder policy — blueprint section 9.2.
 *
 * Entries marked `isPlaceholder` may render only during development or design
 * review. Production builds hide them entirely; a section whose visible list is
 * empty must not render at all.
 */
export function showPlaceholders(): boolean {
  return process.env.NEXT_PUBLIC_SHOW_PLACEHOLDERS === 'true';
}

/** Remove placeholder entries unless placeholder rendering is explicitly enabled. */
export function visibleContent<T extends { isPlaceholder?: boolean }>(items: T[]): T[] {
  return showPlaceholders() ? items : items.filter((item) => !item.isPlaceholder);
}
