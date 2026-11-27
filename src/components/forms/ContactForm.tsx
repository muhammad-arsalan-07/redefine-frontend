'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { formCopy } from '@/data/forms';
import { fetchPublicProgramBySlug, submitContact } from '@/lib/api/public';
import { contactSchema, type ContactFormValues } from '@/lib/validation/schemas';
import { FormField } from './FormField';
import { HoneypotField } from './HoneypotField';
import { SuccessPanel } from './SuccessPanel';
import { resolveSubmissionError, type SubmissionError } from './submit-error';

/**
 * Public contact form (blueprint section 5.5 / FR-04).
 *
 * The subject is prefilled from `?program=<slug>` by looking up the program via
 * the public API. If lookup fails, the form stays empty.
 */
export function ContactForm() {
  const searchParams = useSearchParams();
  const programSlug = searchParams.get('program')?.trim() ?? '';

  const [submitted, setSubmitted] = useState(false);
  const [failure, setFailure] = useState<SubmissionError | null>(null);
  const failureRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
      consentAccepted: false,
      website: '',
    },
  });

  useEffect(() => {
    if (!programSlug) return;

    let cancelled = false;
    void fetchPublicProgramBySlug(programSlug).then((program) => {
      if (cancelled || !program) return;
      if (getValues('subject').trim()) return;
      setValue('subject', `Enquiry: ${program.title}`, {
        shouldDirty: false,
        shouldTouch: false,
        shouldValidate: false,
      });
    });

    return () => {
      cancelled = true;
    };
  }, [getValues, programSlug, setValue]);

  const submitHandler = async (values: ContactFormValues) => {
    setFailure(null);

    try {
      await submitContact(values);
      setSubmitted(true);
    } catch (error) {
      const resolved = resolveSubmissionError(error, {
        rateLimit: formCopy.errors.rateLimit,
        validation: formCopy.errors.validation,
        generic: formCopy.errors.generic,
      });

      for (const [field, message] of Object.entries(resolved.fieldErrors)) {
        setError(field as keyof ContactFormValues, { type: 'server', message });
      }

      setFailure(resolved);
    }
  };

  const onSubmit = handleSubmit(submitHandler);

  useEffect(() => {
    if (failure) failureRef.current?.focus();
  }, [failure]);

  if (submitted) {
    return <SuccessPanel title={formCopy.success.title} message={formCopy.success.body} />;
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <p role="status" aria-live="polite" className="sr-only">
        {isSubmitting ? formCopy.errors.sending : ''}
      </p>

      {failure ? (
        <div ref={failureRef} tabIndex={-1} className="focus:outline-none">
          <Alert variant="danger">
            {failure.message}
            {failure.kind === 'generic' ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => void handleSubmit(submitHandler)()}
              >
                {formCopy.errors.retry}
              </Button>
            ) : null}
          </Alert>
        </div>
      ) : null}

      <p className="text-sm text-muted">{formCopy.requiredHint}</p>

      <div className="grid gap-6 md:grid-cols-2">
        <FormField label="Full name" required error={errors.name?.message}>
          {(field) => (
            <Input
              {...field}
              {...register('name')}
              autoComplete="name"
              placeholder="Your full name"
            />
          )}
        </FormField>

        <FormField label="E-mail address" required error={errors.email?.message}>
          {(field) => (
            <Input
              {...field}
              {...register('email')}
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
            />
          )}
        </FormField>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <FormField
          label="Phone number"
          hint="Optional — only if you prefer a call back."
          error={errors.phone?.message}
        >
          {(field) => (
            <Input
              {...field}
              {...register('phone')}
              type="tel"
              autoComplete="tel"
              placeholder="+92 300 0000000"
            />
          )}
        </FormField>

        <FormField label="Subject" required error={errors.subject?.message}>
          {(field) => (
            <Input {...field} {...register('subject')} placeholder="What is your enquiry about?" />
          )}
        </FormField>
      </div>

      <FormField label="Message" required error={errors.message?.message}>
        {(field) => (
          <Textarea
            {...field}
            {...register('message')}
            rows={6}
            placeholder="Tell us about your team, your goals and the change you are navigating."
          />
        )}
      </FormField>

      <div className="space-y-2">
        <Checkbox
          label={formCopy.consent.label}
          hint={formCopy.consent.hint}
          error={errors.consentAccepted?.message}
          {...register('consentAccepted')}
        />
        <p className="pl-8">
          <Link
            href="/privacy-policy"
            className="text-sm font-medium text-indigo-600 underline-offset-4 hover:underline"
          >
            {formCopy.consent.linkLabel}
          </Link>
        </p>
      </div>

      <HoneypotField {...register('website')} />

      <Button type="submit" size="lg" loading={isSubmitting} disabled={isSubmitting}>
        {isSubmitting ? formCopy.errors.sending : 'Send message'}
      </Button>
    </form>
  );
}
