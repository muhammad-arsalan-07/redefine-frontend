'use client';

import type { InputHTMLAttributes } from 'react';

export interface HoneypotFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'name'> {
  name?: string;
}

/**
 * Spam trap (blueprint section 8.3).
 *
 * The field is hidden from users and assistive technology, removed from the
 * tab order and excluded from autofill. Automated submitters that fill every
 * input are rejected by the schema and by the backend.
 */
export function HoneypotField({ name = 'website', className, ...props }: HoneypotFieldProps) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] top-0 h-px w-px overflow-hidden">
      <label htmlFor="honeypot-website">Leave this field empty</label>
      <input
        id="honeypot-website"
        name={name}
        type="text"
        tabIndex={-1}
        autoComplete="off"
        className={className}
        {...props}
      />
    </div>
  );
}
