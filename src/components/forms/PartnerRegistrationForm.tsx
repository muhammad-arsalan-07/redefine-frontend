'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useForm, useWatch, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { UserPlus } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { formCopy, industryOptions, partnerRegistrationCopy } from '@/data/forms';
import { submitInstituteApplication, submitTrainerApplication } from '@/lib/api/public';
import {
  buildInstituteRegistrationPayload,
  buildPartnerRegistrationPayload,
  partnerRegistrationSchema,
  type PartnerRegistrationFormValues,
  type RegistrationType,
} from '@/lib/validation/schemas';
import { FormField } from './FormField';
import { HoneypotField } from './HoneypotField';
import { RegistrationTypeSelector } from './RegistrationTypeSelector';
import { SuccessPanel } from './SuccessPanel';
import { resolveSubmissionError, type SubmissionError } from './submit-error';

function createDefaultValues(registrationType: RegistrationType): PartnerRegistrationFormValues {
  return {
    registrationType,
    email: '',
    phone: '',
    consentAccepted: false,
    website: '',
    fullName: '',
    professionalTitle: '',
    expertise: '',
    yearsOfExperience: '',
    keySkills: '',
    city: '',
    introduction: '',
    companyName: '',
    contactPersonName: '',
    industry: '',
    industryOther: '',
    requirements: '',
    message: '',
    password: '',
    confirmPassword: '',
  };
}

/**
 * Partner registration form — CR-03 (blueprint section 5.3 / FR-05).
 *
 * One form with exactly two choices. The trainer branch keeps its original
 * fields, validation and `/trainer-applications` payload. The institute branch
 * reuses the old Business fields with institute wording, adds a password and
 * posts to the renamed `/institute-applications` endpoint.
 */
export function PartnerRegistrationForm({
  initialType = 'individual',
}: {
  initialType?: RegistrationType;
}) {
  const [submitted, setSubmitted] = useState(false);
  const [failure, setFailure] = useState<SubmissionError | null>(null);
  const failureRef = useRef<HTMLDivElement>(null);

  const {
    control,
    register,
    handleSubmit,
    setError,
    clearErrors,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PartnerRegistrationFormValues>({
    resolver: zodResolver(partnerRegistrationSchema) as unknown as Resolver<PartnerRegistrationFormValues>,
    defaultValues: createDefaultValues(initialType),
    shouldFocusError: true,
  });

  const registrationType = useWatch({ control, name: 'registrationType' });
  const industry = useWatch({ control, name: 'industry' });

  function fieldError(name: keyof PartnerRegistrationFormValues): string | undefined {
    return errors[name]?.message;
  }

  function handleTypeChange(next: RegistrationType): void {
    if (next === registrationType) return;

    // Keep only the shared e-mail/phone (and consent); clear every type-specific
    // value, both password fields and all validation errors from the old branch.
    const shared = {
      email: getValues('email'),
      phone: getValues('phone'),
      consentAccepted: getValues('consentAccepted'),
      website: '',
    };

    reset({ ...createDefaultValues(next), ...shared });
    clearErrors();
    setFailure(null);
  }

  const submitHandler = async (values: PartnerRegistrationFormValues) => {
    setFailure(null);

    try {
      if (values.registrationType === 'individual') {
        await submitTrainerApplication(buildPartnerRegistrationPayload(values));
      } else {
        await submitInstituteApplication(buildInstituteRegistrationPayload(values));
      }
      setSubmitted(true);
    } catch (error) {
      const duplicate =
        values.registrationType === 'individual'
          ? formCopy.errors.duplicateTrainer
          : formCopy.errors.duplicateInstitute;
      const resolved = resolveSubmissionError(error, {
        duplicate,
        rateLimit: formCopy.errors.rateLimit,
        validation: formCopy.errors.validation,
        generic: formCopy.errors.generic,
      });

      for (const [field, message] of Object.entries(resolved.fieldErrors)) {
        setError(field as keyof PartnerRegistrationFormValues, { type: 'server', message });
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

  const individualFields = (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <FormField label="Full Name" required error={fieldError('fullName')}>
          {(field) => (
            <Input
              {...field}
              {...register('fullName')}
              autoComplete="name"
              placeholder="Your full name"
            />
          )}
        </FormField>

        <FormField label="Official Email" required error={fieldError('email')}>
          {(field) => (
            <Input
              {...field}
              {...register('email')}
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
            />
          )}
        </FormField>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <FormField label="Mobile/WhatsApp" required error={fieldError('phone')}>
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

        <FormField label="City/Base Location" required error={fieldError('city')}>
          {(field) => (
            <Input
              {...field}
              {...register('city')}
              autoComplete="address-level2"
              placeholder="Karachi, Pakistan"
            />
          )}
        </FormField>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <FormField label="Professional Title" hint="Optional." error={fieldError('professionalTitle')}>
          {(field) => (
            <Input
              {...field}
              {...register('professionalTitle')}
              autoComplete="organization-title"
              placeholder="e.g. Leadership & Development Consultant"
            />
          )}
        </FormField>

        <FormField label="Primary Specialization" hint="Optional." error={fieldError('expertise')}>
          {(field) => (
            <Input
              {...field}
              {...register('expertise')}
              placeholder="e.g. Leadership development"
            />
          )}
        </FormField>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <FormField
          label="Years of Experience"
          hint="Optional — a whole number between 0 and 60."
          error={fieldError('yearsOfExperience')}
        >
          {(field) => (
            <Input
              {...field}
              {...register('yearsOfExperience')}
              inputMode="numeric"
              placeholder="7"
            />
          )}
        </FormField>

        <FormField
          label="Key Skills (comma separated)"
          hint="Optional — separate each skill with a comma."
          error={fieldError('keySkills')}
        >
          {(field) => (
            <Input
              {...field}
              {...register('keySkills')}
              placeholder="e.g. Leadership, facilitation, change management"
            />
          )}
        </FormField>
      </div>

      <FormField
        label="Professional Bio"
        required
        hint="At least 30 characters."
        error={fieldError('introduction')}
      >
        {(field) => (
          <Textarea
            {...field}
            {...register('introduction')}
            rows={6}
            placeholder="Tell us about your experience and the training you deliver"
          />
        )}
      </FormField>
    </div>
  );

  const instituteFields = (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        <FormField
          label="Institute name / Company name"
          required
          error={fieldError('companyName')}
        >
          {(field) => (
            <Input
              {...field}
              {...register('companyName')}
              autoComplete="organization"
              placeholder="Your institute or company name"
            />
          )}
        </FormField>

        <FormField label="Contact person" required error={fieldError('contactPersonName')}>
          {(field) => (
            <Input
              {...field}
              {...register('contactPersonName')}
              autoComplete="name"
              placeholder="Who should we contact?"
            />
          )}
        </FormField>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <FormField label="Official Email" required error={fieldError('email')}>
          {(field) => (
            <Input
              {...field}
              {...register('email')}
              type="email"
              autoComplete="email"
              placeholder="you@institute.example"
            />
          )}
        </FormField>

        <FormField
          label="Mobile/WhatsApp (phone number)"
          required
          error={fieldError('phone')}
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
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <FormField
          label="Password"
          required
          hint={partnerRegistrationCopy.passwordHint}
          error={fieldError('password')}
        >
          {(field) => (
            <Input
              {...field}
              {...register('password')}
              type="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
            />
          )}
        </FormField>

        <FormField
          label="Confirm Password"
          required
          hint={partnerRegistrationCopy.confirmPasswordHint}
          error={fieldError('confirmPassword')}
        >
          {(field) => (
            <Input
              {...field}
              {...register('confirmPassword')}
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter your password"
            />
          )}
        </FormField>
      </div>

      <FormField label="Industry" required error={fieldError('industry')}>
        {(field) => (
          <Select {...field} {...register('industry')} defaultValue="">
            <option value="">Select an industry</option>
            {industryOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
        )}
      </FormField>

      {industry === 'Other' ? (
        <FormField
          label="Please specify your industry"
          required
          error={fieldError('industryOther')}
        >
          {(field) => (
            <Input {...field} {...register('industryOther')} placeholder="Your industry" />
          )}
        </FormField>
      ) : null}

      <FormField
        label="Your requirements"
        required
        hint="At least 20 characters — the capability you want to build and why."
        error={fieldError('requirements')}
      >
        {(field) => (
          <Textarea
            {...field}
            {...register('requirements')}
            rows={6}
            placeholder="Describe the training or capability you need"
          />
        )}
      </FormField>

      <FormField
        label="Anything else?"
        hint="Optional — delivery preferences, timelines or participants."
        error={fieldError('message')}
      >
        {(field) => (
          <Textarea
            {...field}
            {...register('message')}
            rows={4}
            placeholder="Add any further details"
          />
        )}
      </FormField>
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <p role="status" aria-live="polite" className="sr-only">
        {isSubmitting
          ? formCopy.errors.sending
          : `${registrationType === 'individual' ? partnerRegistrationCopy.individualLabel : partnerRegistrationCopy.instituteLabel} registration selected.`}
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

      <div className="space-y-3 border-b border-line pb-6">
        <p className="text-center text-[0.8125rem] leading-tight font-semibold tracking-[0.12em] text-indigo-600 uppercase">
          {partnerRegistrationCopy.typePrompt}
        </p>
        <RegistrationTypeSelector value={registrationType} onChange={handleTypeChange} />
      </div>

      {registrationType === 'individual' ? individualFields : instituteFields}

      <div className="space-y-2 border-t border-line pt-6">
        <Checkbox
          label={formCopy.consent.label}
          hint={formCopy.consent.hint}
          error={fieldError('consentAccepted')}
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

      <Button
        type="submit"
        size="lg"
        fullWidth
        loading={isSubmitting}
        disabled={isSubmitting}
        leftIcon={<UserPlus aria-hidden="true" className="h-5 w-5" />}
      >
        {isSubmitting ? formCopy.errors.sending : partnerRegistrationCopy.submitLabel}
      </Button>
    </form>
  );
}
