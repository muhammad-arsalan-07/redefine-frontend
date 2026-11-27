import { z } from 'zod';

/**
 * Public form schemas — blueprint sections 5.3–5.5 (validation mirrors the
 * backend DTOs) and section 8.3 (honeypot handling).
 *
 * The rules are identical to the backend so the browser can give immediate
 * feedback, but the backend stays authoritative.
 */

/** Phone shape mirrors the backend `PHONE_REGEX` (blueprint section 5.1). */
export const PHONE_REGEX = /^\+?[0-9\s().-]{7,20}$/;

/** Optional links must use http(s) and contain no whitespace. */
export const HTTP_URL_REGEX = /^https?:\/\/\S+$/;

/** Name of the honeypot field; it must always stay empty. */
export const HONEYPOT_FIELD = 'website';

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, 'E-mail addresses must be 254 characters or fewer.')
  .pipe(z.email('Please enter a valid e-mail address.'));

/** Consent is a mandatory record — the checkbox must be ticked. */
const consentField = z
  .boolean()
  .refine((value) => value === true, 'Please accept the consent checkbox to continue.');

/** Spam trap: any value means the submission is rejected. */
const honeypotField = z
  .string()
  .max(255)
  .refine((value) => value.trim() === '', 'Submission rejected.');

/** Contact message — blueprint section 5.5. */
export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Please enter your name.')
    .max(100, 'Your name must be 100 characters or fewer.'),
  email: emailField,
  phone: z
    .string()
    .trim()
    .max(20, 'Phone numbers must be 20 characters or fewer.')
    .refine(
      (value) => value === '' || PHONE_REGEX.test(value),
      'Please enter a valid phone number, for example +92 300 0000000.',
    )
    .optional(),
  subject: z
    .string()
    .trim()
    .min(3, 'Please enter a subject.')
    .max(150, 'The subject must be 150 characters or fewer.'),
  message: z
    .string()
    .trim()
    .min(10, 'Please enter a message of at least 10 characters.')
    .max(3000, 'The message must be 3000 characters or fewer.'),
  consentAccepted: consentField,
  website: honeypotField,
});

/**
 * Partner registration — CR-02.
 *
 * A single form with a `registrationType` discriminator. Only the selected
 * type is validated; the payload builder sends only that type's fields.
 */
export const REGISTRATION_TYPES = ['individual', 'institute'] as const;
export type RegistrationType = (typeof REGISTRATION_TYPES)[number];

const optionalText = (max: number, message: string) =>
  z.string().trim().max(max, message).optional();

const phoneField = z
  .string()
  .trim()
  .refine(
    (value) => PHONE_REGEX.test(value),
    'Please enter a valid phone number, for example +92 300 0000000.',
  );

const cityField = z
  .string()
  .trim()
  .min(2, 'Please enter your city or base location.')
  .max(100, 'Your city or base location must be 100 characters or fewer.');

const introductionField = z
  .string()
  .trim()
  .min(30, 'Please write at least 30 characters.')
  .max(1500, 'Your introduction must be 1500 characters or fewer.');

/** Whole years, stored as a string in the form and converted for the API. */
const yearsOfExperienceField = z
  .string()
  .trim()
  .optional()
  .refine(
    (value) => !value || (/^\d+$/.test(value) && Number(value) >= 0 && Number(value) <= 60),
    'Please enter a whole number of years between 0 and 60.',
  );

/** Key skills arrive as one comma-separated string; at most 20 skills of 50 characters. */
const keySkillsField = z
  .string()
  .trim()
  .max(1200, 'Key skills must be 1200 characters or fewer.')
  .optional()
  .refine((value) => {
    if (!value) return true;
    const skills = value
      .split(',')
      .map((skill) => skill.trim())
      .filter(Boolean);
    return skills.length <= 20 && skills.every((skill) => skill.length <= 50);
  }, 'Add at most 20 skills, each 50 characters or fewer.');

const partnerSharedShape = {
  email: emailField,
  phone: phoneField,
  city: cityField,
  introduction: introductionField,
  consentAccepted: consentField,
  website: honeypotField,
};

/** Individual trainer registration. */
export const individualRegistrationSchema = z.object({
  registrationType: z.literal('individual'),
  ...partnerSharedShape,
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name.')
    .max(100, 'Your name must be 100 characters or fewer.'),
  professionalTitle: optionalText(100, 'Your professional title must be 100 characters or fewer.'),
  expertise: optionalText(200, 'Your specialization must be 200 characters or fewer.'),
  yearsOfExperience: yearsOfExperienceField,
  keySkills: keySkillsField,
});

/**
 * Institute registration — the existing Business form fields with Institute
 * wording plus a password. Confirmation is checked in the browser only.
 */
export const instituteRegistrationSchema = z
  .object({
    registrationType: z.literal('institute'),
    companyName: z
      .string()
      .trim()
      .min(2, 'Please enter your company name.')
      .max(150, 'The company name must be 150 characters or fewer.'),
    contactPersonName: z
      .string()
      .trim()
      .min(2, 'Please enter the name of the person to contact.')
      .max(100, 'The contact name must be 100 characters or fewer.'),
    email: emailField,
    phone: phoneField,
    industry: z
      .string()
      .trim()
      .min(2, 'Please choose an industry.')
      .max(100, 'The industry must be 100 characters or fewer.'),
    industryOther: optionalText(100, 'The industry must be 100 characters or fewer.'),
    requirements: z
      .string()
      .trim()
      .min(20, 'Please describe your requirements in at least 20 characters.')
      .max(2000, 'Your requirements must be 2000 characters or fewer.'),
    message: optionalText(2000, 'The message must be 2000 characters or fewer.'),
    consentAccepted: consentField,
    website: honeypotField,
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long.')
      .max(128, 'Password must be 128 characters or fewer.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .superRefine((values, ctx) => {
    if (values.password !== values.confirmPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['confirmPassword'],
        message: 'Passwords do not match.',
      });
    }

    if (
      values.industry === 'Other' &&
      (!values.industryOther || values.industryOther.trim().length < 2)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['industryOther'],
        message: 'Please enter your industry.',
      });
    }
  });

export const partnerRegistrationSchema = z.discriminatedUnion('registrationType', [
  individualRegistrationSchema,
  instituteRegistrationSchema,
]);

/**
 * Flat shape used by react-hook-form. The discriminated union validates only
 * the selected type; every field is present here so switching type can keep the
 * shared e-mail/phone and clear the rest.
 */
export interface PartnerRegistrationFormValues {
  registrationType: RegistrationType;
  email: string;
  phone: string;
  consentAccepted: boolean;
  website: string;
  fullName?: string;
  professionalTitle?: string;
  expertise?: string;
  yearsOfExperience?: string;
  keySkills?: string;
  city?: string;
  introduction?: string;
  companyName?: string;
  contactPersonName?: string;
  industry?: string;
  industryOther?: string;
  requirements?: string;
  message?: string;
  password?: string;
  confirmPassword?: string;
}

/** Body sent to `POST /trainer-applications`. */
export interface PartnerRegistrationPayload {
  registrationType: 'individual';
  email: string;
  phone: string;
  city: string;
  introduction: string;
  consentAccepted: boolean;
  fullName?: string;
  professionalTitle?: string;
  expertise?: string;
  yearsOfExperience?: number;
  keySkills?: string[];
}

export type TrainerRegistrationPayload = PartnerRegistrationPayload;

/** Body sent to `POST /institute-applications` (the Phase 2 institute DTO). */
export interface InstituteRegistrationPayload {
  companyName: string;
  contactPersonName: string;
  email: string;
  phone: string;
  industry: string;
  requirements: string;
  consentAccepted: boolean;
  password: string;
  message?: string;
}

function trimmed(value?: string): string | undefined {
  const result = value?.trim();
  return result ? result : undefined;
}

function normalizeKeySkills(value?: string): string[] | undefined {
  const result = trimmed(value);
  if (!result) return undefined;

  const skills = [
    ...new Set(
      result
        .split(',')
        .map((skill) => skill.trim())
        .filter(Boolean),
    ),
  ];

  return skills.length > 0 ? skills : undefined;
}

/**
 * Builds the trainer payload. It never sends institute fields, the
 * confirmation or the honeypot, so the existing API contract stays untouched.
 */
export function buildPartnerRegistrationPayload(
  values: PartnerRegistrationFormValues,
): PartnerRegistrationPayload {
  if (values.registrationType !== 'individual') {
    throw new Error('buildPartnerRegistrationPayload only accepts individual registrations.');
  }

  const professionalTitle = trimmed(values.professionalTitle);
  const expertise = trimmed(values.expertise);
  const years = trimmed(values.yearsOfExperience);
  const keySkills = normalizeKeySkills(values.keySkills);

  return {
    registrationType: 'individual',
    email: values.email.trim(),
    phone: values.phone.trim(),
    city: values.city?.trim() ?? '',
    introduction: values.introduction?.trim() ?? '',
    consentAccepted: values.consentAccepted,
    fullName: values.fullName?.trim(),
    ...(professionalTitle ? { professionalTitle } : {}),
    ...(expertise ? { expertise } : {}),
    ...(years ? { yearsOfExperience: Number(years) } : {}),
    ...(keySkills ? { keySkills } : {}),
  };
}

/**
 * Builds the institute payload for the renamed Phase 2 endpoint. "Other"
 * resolves into `industry`; the helper field, confirmation, honeypot and every
 * trainer-only value are never sent.
 */
export function buildInstituteRegistrationPayload(
  values: PartnerRegistrationFormValues,
): InstituteRegistrationPayload {
  const industry = values.industry === 'Other' ? trimmed(values.industryOther) : trimmed(values.industry);
  const message = trimmed(values.message);

  return {
    companyName: values.companyName?.trim() ?? '',
    contactPersonName: values.contactPersonName?.trim() ?? '',
    email: values.email.trim(),
    phone: values.phone.trim(),
    industry: industry ?? '',
    requirements: values.requirements?.trim() ?? '',
    consentAccepted: values.consentAccepted,
    password: values.password ?? '',
    ...(message ? { message } : {}),
  };
}

export type ContactFormValues = z.infer<typeof contactSchema>;
export type IndividualRegistrationValues = z.infer<typeof individualRegistrationSchema>;
export type InstituteRegistrationValues = z.infer<typeof instituteRegistrationSchema>;
export type PartnerRegistrationValues = z.infer<typeof partnerRegistrationSchema>;

/** Admin login — blueprint section 7.5. */
export const loginSchema = z.object({
  email: emailField,
  password: z
    .string()
    .min(1, 'Please enter your password.')
    .max(128, 'Password must be 128 characters or fewer.'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

/**
 * Matches a password containing at least 3 of 4 character classes:
 * lowercase, uppercase, digit, symbol.
 */
export const PASSWORD_COMPLEXITY_REGEX =
  /^(?:(?=.*[a-z])(?=.*[A-Z])(?=.*\d)|(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9\s])|(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9\s])|(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]))/;

/** Admin change password — blueprint section 7.5. */
export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, 'Please enter your current password.')
      .max(128, 'Password must be 128 characters or fewer.'),
    newPassword: z
      .string()
      .min(12, 'New password must be at least 12 characters long.')
      .max(128, 'New password must be 128 characters or fewer.')
      .regex(
        PASSWORD_COMPLEXITY_REGEX,
        'Password must contain at least 3 of: lowercase, uppercase, digit, symbol.',
      ),
    confirmPassword: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'New password must differ from current password.',
    path: ['newPassword'],
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

/**
 * Institute password change — CR-03 Phase 7.
 *
 * Mirrors the institute backend DTO (8–128 characters), which is deliberately
 * lighter than the admin policy above. No extra complexity rule is invented
 * here; the backend remains authoritative.
 */
export const instituteChangePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, 'Please enter your current password.')
      .max(128, 'Password must be 128 characters or fewer.'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters long.')
      .max(128, 'New password must be 128 characters or fewer.'),
    confirmPassword: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'New password must differ from current password.',
    path: ['newPassword'],
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export type InstituteChangePasswordFormValues = z.infer<typeof instituteChangePasswordSchema>;

