import { describe, expect, it } from 'vitest';
import {
  REGISTRATION_TYPES,
  buildInstituteRegistrationPayload,
  buildPartnerRegistrationPayload,
  contactSchema,
  partnerRegistrationSchema,
  type PartnerRegistrationFormValues,
} from './schemas';

const validContact = {
  name: 'Sample Sender',
  email: 'sender@example.com',
  phone: '+92 321 0000000',
  subject: 'Leadership workshop enquiry',
  message: 'Hello, we would like to know about customized leadership programs.',
  consentAccepted: true,
  website: '',
};

const validIndividual = {
  registrationType: 'individual' as const,
  fullName: 'Sample Applicant',
  email: 'applicant@example.com',
  phone: '+92 300 0000000',
  city: 'Karachi',
  professionalTitle: 'Learning & Development Consultant',
  expertise: 'Leadership development, soft skills',
  yearsOfExperience: '7',
  keySkills: 'Leadership development, Facilitation',
  introduction:
    'I design and deliver interactive leadership workshops for mid-level managers and teams.',
  consentAccepted: true,
  website: '',
};

const validInstitute = {
  registrationType: 'institute' as const,
  companyName: 'Sample Institute',
  contactPersonName: 'Sample Contact',
  email: 'institute@example.com',
  phone: '+92 21 00000000',
  industry: 'Education & Academia',
  requirements: 'We need leadership training for our newly appointed programme managers.',
  message: 'Prefer on-site delivery in Lahore.',
  consentAccepted: true,
  website: '',
  password: 'InstitutePass1!',
  confirmPassword: 'InstitutePass1!',
};

describe('contactSchema', () => {
  it('accepts a valid contact message', () => {
    const result = contactSchema.safeParse(validContact);

    expect(result.success).toBe(true);
    expect(result.data?.email).toBe('sender@example.com');
  });

  it('requires a name of at least two characters', () => {
    expect(contactSchema.safeParse({ ...validContact, name: 'A' }).success).toBe(false);
  });

  it('requires a valid e-mail address', () => {
    expect(contactSchema.safeParse({ ...validContact, email: 'not-an-email' }).success).toBe(false);
  });

  it('allows an empty or valid phone number only', () => {
    expect(contactSchema.safeParse({ ...validContact, phone: '' }).success).toBe(true);
    expect(contactSchema.safeParse({ ...validContact, phone: 'call me' }).success).toBe(false);
  });

  it('requires a subject and a message of at least ten characters', () => {
    expect(contactSchema.safeParse({ ...validContact, subject: 'ab' }).success).toBe(false);
    expect(contactSchema.safeParse({ ...validContact, message: 'short' }).success).toBe(false);
  });

  it('requires consent to be accepted', () => {
    expect(contactSchema.safeParse({ ...validContact, consentAccepted: false }).success).toBe(
      false,
    );
  });

  it('rejects a filled honeypot field', () => {
    expect(
      contactSchema.safeParse({ ...validContact, website: 'https://spam.example' }).success,
    ).toBe(false);
  });
});

describe('partnerRegistrationSchema', () => {
  it('offers exactly the trainer and institute types', () => {
    expect(REGISTRATION_TYPES).toEqual(['individual', 'institute']);
  });

  it('accepts a valid individual registration', () => {
    const result = partnerRegistrationSchema.safeParse(validIndividual);

    expect(result.success).toBe(true);
    if (result.success && result.data.registrationType === 'individual') {
      expect(result.data.yearsOfExperience).toBe('7');
    } else {
      throw new Error('Expected an individual registration');
    }
  });

  it('accepts a valid institute registration', () => {
    const result = partnerRegistrationSchema.safeParse(validInstitute);

    expect(result.success).toBe(true);
    if (result.success && result.data.registrationType === 'institute') {
      expect(result.data.companyName).toBe('Sample Institute');
    } else {
      throw new Error('Expected an institute registration');
    }
  });

  it('requires a phone number that matches the phone format', () => {
    expect(partnerRegistrationSchema.safeParse({ ...validIndividual, phone: '' }).success).toBe(
      false,
    );
    expect(partnerRegistrationSchema.safeParse({ ...validIndividual, phone: '123' }).success).toBe(
      false,
    );
    expect(partnerRegistrationSchema.safeParse({ ...validInstitute, phone: '' }).success).toBe(
      false,
    );
  });

  it('requires a city or base location for individual trainers', () => {
    expect(partnerRegistrationSchema.safeParse({ ...validIndividual, city: '' }).success).toBe(
      false,
    );
  });

  it('limits years of experience to whole numbers between 0 and 60', () => {
    expect(
      partnerRegistrationSchema.safeParse({ ...validIndividual, yearsOfExperience: '-1' }).success,
    ).toBe(false);
    expect(
      partnerRegistrationSchema.safeParse({ ...validIndividual, yearsOfExperience: '61' }).success,
    ).toBe(false);
    expect(
      partnerRegistrationSchema.safeParse({ ...validIndividual, yearsOfExperience: '4.5' }).success,
    ).toBe(false);
    expect(
      partnerRegistrationSchema.safeParse({ ...validIndividual, yearsOfExperience: '' }).success,
    ).toBe(true);
  });

  it('requires an individual introduction of at least 30 characters', () => {
    expect(
      partnerRegistrationSchema.safeParse({ ...validIndividual, introduction: 'Too short' })
        .success,
    ).toBe(false);
  });

  it('requires the old Business fields for an institute registration', () => {
    expect(
      partnerRegistrationSchema.safeParse({ ...validInstitute, companyName: '' }).success,
    ).toBe(false);
    expect(
      partnerRegistrationSchema.safeParse({ ...validInstitute, contactPersonName: '' }).success,
    ).toBe(false);
    expect(partnerRegistrationSchema.safeParse({ ...validInstitute, industry: '' }).success).toBe(
      false,
    );
    expect(
      partnerRegistrationSchema.safeParse({ ...validInstitute, requirements: 'Too short' })
        .success,
    ).toBe(false);
    expect(partnerRegistrationSchema.safeParse({ ...validInstitute, message: '' }).success).toBe(
      true,
    );
  });

  it('requires free text only when the institute industry is Other', () => {
    const withoutOther = partnerRegistrationSchema.safeParse({
      ...validInstitute,
      industry: 'Other',
      industryOther: '',
    });

    expect(withoutOther.success).toBe(false);
    expect(withoutOther.error?.issues[0]?.path).toEqual(['industryOther']);
    expect(
      partnerRegistrationSchema.safeParse({
        ...validInstitute,
        industry: 'Other',
        industryOther: 'Hospitality',
      }).success,
    ).toBe(true);
  });

  it('validates the institute password and its confirmation in the browser only', () => {
    expect(
      partnerRegistrationSchema.safeParse({ ...validInstitute, password: 'short' }).success,
    ).toBe(false);
    expect(
      partnerRegistrationSchema.safeParse({ ...validInstitute, password: 'a'.repeat(129) }).success,
    ).toBe(false);
    expect(
      partnerRegistrationSchema.safeParse({ ...validInstitute, confirmPassword: 'Different1!' })
        .success,
    ).toBe(false);
    expect(
      partnerRegistrationSchema.safeParse({ ...validIndividual, password: 'short' }).success,
    ).toBe(true);
  });

  it('never validates hidden fields from the unselected type', () => {
    expect(
      partnerRegistrationSchema.safeParse({
        ...validIndividual,
        companyName: '',
        requirements: '',
        password: '',
        confirmPassword: '',
        industry: 'Other',
      }).success,
    ).toBe(true);
    expect(
      partnerRegistrationSchema.safeParse({
        ...validInstitute,
        city: '',
        introduction: '',
        fullName: '',
        yearsOfExperience: 'not-a-number',
      }).success,
    ).toBe(true);
  });

  it('requires consent and an empty honeypot for both types', () => {
    expect(
      partnerRegistrationSchema.safeParse({ ...validIndividual, consentAccepted: false }).success,
    ).toBe(false);
    expect(partnerRegistrationSchema.safeParse({ ...validIndividual, website: 'spam' }).success).toBe(
      false,
    );
    expect(
      partnerRegistrationSchema.safeParse({ ...validInstitute, consentAccepted: false }).success,
    ).toBe(false);
    expect(partnerRegistrationSchema.safeParse({ ...validInstitute, website: 'spam' }).success).toBe(
      false,
    );
  });

  it('rejects an unknown registration type', () => {
    expect(
      partnerRegistrationSchema.safeParse({ ...validIndividual, registrationType: 'partner' })
        .success,
    ).toBe(false);
  });
});

describe('buildPartnerRegistrationPayload', () => {
  const individualValues: PartnerRegistrationFormValues = {
    registrationType: 'individual',
    fullName: '  Sample Applicant  ',
    email: '  Applicant@Example.com ',
    phone: ' +92 300 0000000 ',
    city: ' Karachi ',
    professionalTitle: '  Leadership Coach ',
    expertise: ' Leadership development ',
    yearsOfExperience: '7',
    keySkills: ' Leadership , Facilitation , Leadership , ',
    introduction:
      '  I design and deliver interactive leadership workshops for mid-level managers.  ',
    consentAccepted: true,
    website: '',
  };

  it('builds an individual payload with only individual fields', () => {
    const payload = buildPartnerRegistrationPayload(individualValues);

    expect(payload).toEqual({
      registrationType: 'individual',
      fullName: 'Sample Applicant',
      email: 'Applicant@Example.com',
      phone: '+92 300 0000000',
      city: 'Karachi',
      professionalTitle: 'Leadership Coach',
      expertise: 'Leadership development',
      yearsOfExperience: 7,
      keySkills: ['Leadership', 'Facilitation'],
      introduction:
        'I design and deliver interactive leadership workshops for mid-level managers.',
      consentAccepted: true,
    });
    expect(payload).not.toHaveProperty('password');
    expect(payload).not.toHaveProperty('confirmPassword');
    expect(payload).not.toHaveProperty('companyName');
    expect(payload).not.toHaveProperty('website');
  });

  it('omits empty optional values and converts an empty year string', () => {
    const payload = buildPartnerRegistrationPayload({
      ...individualValues,
      professionalTitle: '',
      expertise: '   ',
      yearsOfExperience: '',
      keySkills: '',
    });

    expect(payload).not.toHaveProperty('professionalTitle');
    expect(payload).not.toHaveProperty('expertise');
    expect(payload).not.toHaveProperty('yearsOfExperience');
    expect(payload).not.toHaveProperty('keySkills');
  });

  it('refuses to build a trainer payload from institute values', () => {
    expect(() =>
      buildPartnerRegistrationPayload({
        ...individualValues,
        registrationType: 'institute',
      }),
    ).toThrow(/only accepts individual/);
  });
});

describe('buildInstituteRegistrationPayload', () => {
  const instituteValues: PartnerRegistrationFormValues = {
    registrationType: 'institute',
    companyName: '  Sample Institute ',
    contactPersonName: ' Sample Contact ',
    email: ' institute@example.com ',
    phone: ' +92 21 00000000 ',
    industry: 'Manufacturing',
    requirements: '  We need change-management training for our staff.  ',
    message: ' Prefer on-site delivery. ',
    consentAccepted: true,
    website: '',
    password: 'InstitutePass1!',
    confirmPassword: 'InstitutePass1!',
  };

  it('builds the Phase 2 institute payload without confirmation or hidden fields', () => {
    const payload = buildInstituteRegistrationPayload(instituteValues);

    expect(payload).toEqual({
      companyName: 'Sample Institute',
      contactPersonName: 'Sample Contact',
      email: 'institute@example.com',
      phone: '+92 21 00000000',
      industry: 'Manufacturing',
      requirements: 'We need change-management training for our staff.',
      message: 'Prefer on-site delivery.',
      consentAccepted: true,
      password: 'InstitutePass1!',
    });
    expect(payload).not.toHaveProperty('confirmPassword');
    expect(payload).not.toHaveProperty('registrationType');
    expect(payload).not.toHaveProperty('industryOther');
    expect(payload).not.toHaveProperty('website');
    expect(payload).not.toHaveProperty('city');
    expect(payload).not.toHaveProperty('introduction');
  });

  it('resolves the Other industry helper into industry', () => {
    const payload = buildInstituteRegistrationPayload({
      ...instituteValues,
      industry: 'Other',
      industryOther: '  Hospitality ',
      message: '',
    });

    expect(payload.industry).toBe('Hospitality');
    expect(payload).not.toHaveProperty('message');
    expect(payload).not.toHaveProperty('industryOther');
  });
});
