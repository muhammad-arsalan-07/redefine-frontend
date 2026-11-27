'use client';

import { useId, type ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';

/** Props handed to the input so labels, hints and errors stay connected. */
export interface FormFieldRenderProps {
  id: string;
  'aria-invalid': true | undefined;
  'aria-describedby': string | undefined;
}

export interface FormFieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: (field: FormFieldRenderProps) => ReactNode;
}

/**
 * Wraps a single form control with its label, hint and error message.
 *
 * The control receives the ids it needs (`id`, `aria-invalid`,
 * `aria-describedby`) so screen readers announce the hint and the error
 * together with the field.
 */
export function FormField({ label, hint, error, required = false, children }: FormFieldProps) {
  const generatedId = useId().replace(/:/g, '');
  const fieldId = `field-${generatedId}`;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="w-full">
      <label htmlFor={fieldId} className="mb-1.5 block text-sm font-medium text-navy-900">
        {label}
        {required ? (
          <span aria-hidden="true" className="text-danger">
            {' '}
            *
          </span>
        ) : null}
      </label>
      {children({
        id: fieldId,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy,
      })}
      {hint ? (
        <p id={hintId} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 flex items-center gap-1.5 text-sm text-danger"
        >
          <CircleAlert aria-hidden="true" className="h-4 w-4 shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  );
}
