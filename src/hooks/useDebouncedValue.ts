'use client';

import { useEffect, useState } from 'react';

/**
 * Delay a rapidly changing value (CR-01 program name filter).
 *
 * The input stays fully responsive while the filtered list updates only after
 * the visitor pauses typing. The timer is cleared on every change and unmount.
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
