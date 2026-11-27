'use client';

import { useEffect, useRef } from 'react';
import { CircleCheck } from 'lucide-react';

export interface SuccessPanelProps {
  title: string;
  message?: string;
}

/**
 * Confirmation shown after a successful submission (blueprint section 7.4).
 *
 * It takes focus so the outcome is announced and reachable by keyboard, and
 * it deliberately contains no account, login or dashboard language.
 */
export function SuccessPanel({ title, message }: SuccessPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panelRef.current?.focus();
  }, []);

  return (
    <div
      ref={panelRef}
      tabIndex={-1}
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-success/20 bg-success/5 p-8 text-center focus:outline-none"
    >
      <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
        <CircleCheck aria-hidden="true" className="h-7 w-7" />
      </span>
      <h3 className="mt-5 font-heading text-2xl font-bold text-navy-900">{title}</h3>
      {message ? <p className="mt-3 text-base leading-relaxed text-muted">{message}</p> : null}
    </div>
  );
}
