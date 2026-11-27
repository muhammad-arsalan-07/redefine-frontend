/**
 * Copy for the public forms and their pages — blueprint sections 5.3–5.5 and
 * 7.4. Only interface text lives here; nothing here states a business fact
 * that is not already confirmed in the DOCX or the site configuration.
 */

export const formCopy = {
  success: {
    title: 'Thank you! The RE-DEFINE team will contact you.',
    body: 'Your message has been received. The RE-DEFINE team will get back to you shortly.',
  },
  errors: {
    sending: 'Sending…',
    generic: 'Something went wrong. Please try again.',
    rateLimit: 'Too many attempts, please try again later.',
    validation: 'Please correct the highlighted fields and try again.',
    duplicateTrainer:
      "We've already received an application from this email. Our team will be in touch.",
    duplicateInstitute:
      'We already have a registration for this company. Use the Contact page to share additional details.',
    retry: 'Try again',
  },
  consent: {
    label: 'I consent to RE-DEFINE storing my details so the team can respond to my enquiry.',
    hint: 'See the draft privacy policy for how your information is handled.',
    linkLabel: 'Read the draft privacy policy',
  },
  requiredHint: 'Fields marked with an asterisk are required.',
} as const;

export const contactPageCopy = {
  eyebrow: 'Get in Touch',
  title: 'Contact RE-DEFINE',
  lead: 'Tell us about your team, your goals and the change you are navigating. We will help you identify the right next step.',
  infoTitle: 'Contact details',
  infoNote:
    'These details are placeholders. The official e-mail, phone number, address and office hours are published before launch.',
  emailLabel: 'E-mail',
  phoneLabel: 'Phone / WhatsApp',
  addressLabel: 'Office address',
  hoursLabel: 'Office hours',
  formTitle: 'Send us a message',
} as const;

export const partnerRegistrationCopy = {
  badge: 'PARTNER REGISTRATION',
  title: 'Join RE-DEFINE',
  subtitle: 'Register with RE-DEFINE and our team will contact you.',
  typePrompt: 'I AM REGISTERING AS:',
  individualLabel: 'Register as Trainer',
  instituteLabel: 'Register as Institute',
  submitLabel: 'Submit Registration',
  passwordHint: 'Use at least 8 characters.',
  confirmPasswordHint:
    'You will be able to log in once the RE-DEFINE team approves your application.',
  note: 'The RE-DEFINE team reviews every registration and contacts you directly.',
} as const;

export const instituteRegistrationCopy = {
  eyebrow: 'Partner Registration',
  title: 'Register as Institute',
  lead: 'Tell us about your institute and the capability you want to build. We will come back with a practical next step.',
  formTitle: 'Institute registration',
} as const;

export const legalPageCopy = {
  badge: 'Draft',
  notice:
    'This page is a draft placeholder. The final wording has to be supplied and approved before launch.',
  pending: 'To be supplied before launch.',
} as const;

/** Suggested industries for the institute registration form (blueprint section 5.4). */
export const industryOptions = [
  'Technology & Software',
  'Financial Services',
  'Insurance',
  'Manufacturing',
  'Pharmaceuticals & Healthcare',
  'Telecommunications',
  'Energy & Utilities',
  'Retail & Consumer Goods',
  'Education & Academia',
  'Professional Services',
  'Logistics & Transport',
  'Public Sector',
  'Non-Profit',
  'Other',
] as const;
