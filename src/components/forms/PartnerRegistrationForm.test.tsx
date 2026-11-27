import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { formCopy, partnerRegistrationCopy } from '@/data/forms';
import { ApiError } from '@/lib/api/errors';
import {
  submitInstituteApplication,
  submitTrainerApplication,
} from '@/lib/api/public';
import { PartnerRegistrationForm } from './PartnerRegistrationForm';

vi.mock('@/lib/api/public', () => ({
  submitContact: vi.fn(),
  submitTrainerApplication: vi.fn(),
  submitInstituteApplication: vi.fn(),
}));

const mockedTrainerSubmit = vi.mocked(submitTrainerApplication);
const mockedInstituteSubmit = vi.mocked(submitInstituteApplication);

const individualBio =
  'I design and deliver interactive leadership workshops for mid-level managers and teams.';
const instituteRequirements =
  'We need leadership training for our newly appointed programme managers and team leads.';

function fillIndividualForm() {
  fireEvent.change(screen.getByLabelText(/Full Name/), {
    target: { value: 'Sample Applicant' },
  });
  fireEvent.change(screen.getByLabelText(/Official Email/), {
    target: { value: 'applicant@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/Mobile\/WhatsApp/), {
    target: { value: '+92 300 0000000' },
  });
  fireEvent.change(screen.getByLabelText(/City\/Base Location/), {
    target: { value: 'Karachi' },
  });
  fireEvent.change(screen.getByLabelText(/Professional Title/), {
    target: { value: 'Leadership Coach' },
  });
  fireEvent.change(screen.getByLabelText(/Primary Specialization/), {
    target: { value: 'Leadership development' },
  });
  fireEvent.change(screen.getByLabelText(/Years of Experience/), {
    target: { value: '7' },
  });
  fireEvent.change(screen.getByLabelText(/Key Skills/), {
    target: { value: 'Leadership, Facilitation' },
  });
  fireEvent.change(screen.getByLabelText(/Professional Bio/), {
    target: { value: individualBio },
  });
  fireEvent.click(screen.getByLabelText(/I consent/));
}

function fillInstituteForm() {
  fireEvent.change(screen.getByLabelText(/Institute name/), {
    target: { value: 'Sample Institute' },
  });
  fireEvent.change(screen.getByLabelText(/Contact person/), {
    target: { value: 'Sample Contact' },
  });
  fireEvent.change(screen.getByLabelText(/Official Email/), {
    target: { value: 'institute@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/Mobile\/WhatsApp/), {
    target: { value: '+92 21 00000000' },
  });
  fireEvent.change(screen.getByLabelText(/^Password/), {
    target: { value: 'InstitutePass1!' },
  });
  fireEvent.change(screen.getByLabelText(/Confirm Password/), {
    target: { value: 'InstitutePass1!' },
  });
  fireEvent.change(screen.getByLabelText(/^Industry/), {
    target: { value: 'Education & Academia' },
  });
  fireEvent.change(screen.getByLabelText(/Your requirements/), {
    target: { value: instituteRequirements },
  });
  fireEvent.click(screen.getByLabelText(/I consent/));
}

function selectInstitute() {
  fireEvent.click(screen.getByRole('radio', { name: 'Register as Institute' }));
}

function selectTrainer() {
  fireEvent.click(screen.getByRole('radio', { name: 'Register as Trainer' }));
}

describe('PartnerRegistrationForm', () => {
  beforeEach(() => {
    mockedTrainerSubmit.mockReset();
    mockedInstituteSubmit.mockReset();
  });

  it('sends only individual fields and shows the thank-you panel', async () => {
    mockedTrainerSubmit.mockResolvedValue({ id: '1', message: 'Thank you' });

    render(<PartnerRegistrationForm />);
    fillIndividualForm();

    fireEvent.click(screen.getByRole('button', { name: 'Submit Registration' }));

    await waitFor(() => {
      expect(mockedTrainerSubmit).toHaveBeenCalledTimes(1);
    });

    expect(mockedTrainerSubmit).toHaveBeenCalledWith({
      registrationType: 'individual',
      fullName: 'Sample Applicant',
      email: 'applicant@example.com',
      phone: '+92 300 0000000',
      city: 'Karachi',
      professionalTitle: 'Leadership Coach',
      expertise: 'Leadership development',
      yearsOfExperience: 7,
      keySkills: ['Leadership', 'Facilitation'],
      introduction: individualBio,
      consentAccepted: true,
    });

    const payload = mockedTrainerSubmit.mock.calls[0]![0];
    expect(payload).not.toHaveProperty('password');
    expect(payload).not.toHaveProperty('confirmPassword');
    expect(payload).not.toHaveProperty('companyName');
    expect(payload).not.toHaveProperty('website');
    expect(mockedInstituteSubmit).not.toHaveBeenCalled();

    expect(
      await screen.findByText('Thank you! The RE-DEFINE team will contact you.'),
    ).toBeInTheDocument();
  });

  it('sends only institute fields, including the password but not its confirmation', async () => {
    mockedInstituteSubmit.mockResolvedValue({ id: '2', message: 'Thank you' });

    render(<PartnerRegistrationForm />);
    selectInstitute();
    fillInstituteForm();

    fireEvent.click(screen.getByRole('button', { name: 'Submit Registration' }));

    await waitFor(() => {
      expect(mockedInstituteSubmit).toHaveBeenCalledTimes(1);
    });

    expect(mockedInstituteSubmit).toHaveBeenCalledWith({
      companyName: 'Sample Institute',
      contactPersonName: 'Sample Contact',
      email: 'institute@example.com',
      phone: '+92 21 00000000',
      industry: 'Education & Academia',
      requirements: instituteRequirements,
      consentAccepted: true,
      password: 'InstitutePass1!',
    });

    const payload = mockedInstituteSubmit.mock.calls[0]![0];
    expect(payload).not.toHaveProperty('confirmPassword');
    expect(payload).not.toHaveProperty('registrationType');
    expect(payload).not.toHaveProperty('industryOther');
    expect(payload).not.toHaveProperty('website');
    expect(payload).not.toHaveProperty('fullName');
    expect(mockedTrainerSubmit).not.toHaveBeenCalled();

    expect(
      await screen.findByText('Thank you! The RE-DEFINE team will contact you.'),
    ).toBeInTheDocument();
  });

  it('offers exactly two registration options with the required labels', () => {
    render(<PartnerRegistrationForm />);

    const options = screen.getAllByRole('radio');
    expect(options).toHaveLength(2);
    expect(options.map((option) => option.textContent)).toEqual([
      'Register as Trainer',
      'Register as Institute',
    ]);
    expect(screen.queryByText(/Business/)).not.toBeInTheDocument();
  });

  it('uses the shared primary Button variant for submission', () => {
    render(<PartnerRegistrationForm />);

    const submit = screen.getByRole('button', { name: 'Submit Registration' });
    expect(submit).toHaveClass('bg-gold-500', 'text-navy-900', 'h-14', 'w-full');
    expect(submit).not.toHaveClass('bg-form-accent');
  });

  it('uses exactly one active navy option in the registration selector', () => {
    render(<PartnerRegistrationForm />);

    const trainer = screen.getByRole('radio', { name: 'Register as Trainer' });
    const institute = screen.getByRole('radio', { name: 'Register as Institute' });

    expect(trainer).toHaveAttribute('aria-checked', 'true');
    expect(trainer).toHaveClass('bg-navy-900', 'text-white');
    expect(institute).toHaveAttribute('aria-checked', 'false');
    expect(institute).toHaveClass('border-line', 'bg-white', 'text-navy-900');
    expect(institute).not.toHaveClass('bg-navy-900');

    fireEvent.click(institute);

    expect(institute).toHaveAttribute('aria-checked', 'true');
    expect(institute).toHaveClass('bg-navy-900', 'text-white');
    expect(trainer).toHaveAttribute('aria-checked', 'false');
    expect(trainer).not.toHaveClass('bg-navy-900');
  });

  it('renders trainer fields only for trainers and institute fields only for institutes', () => {
    render(<PartnerRegistrationForm />);

    expect(screen.getByLabelText(/Full Name/)).toBeInTheDocument();
    expect(screen.getByLabelText(/City\/Base Location/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Professional Bio/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/^Password/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Confirm Password/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Company name/)).not.toBeInTheDocument();

    selectInstitute();

    expect(screen.getByLabelText(/Institute name/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Contact person/)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Industry/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Your requirements/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Anything else/)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Confirm Password/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Full Name/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/City\/Base Location/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Professional Bio/)).not.toBeInTheDocument();
  });

  it('keeps shared e-mail/phone and clears passwords when switching type', () => {
    render(<PartnerRegistrationForm />);

    fireEvent.change(screen.getByLabelText(/Official Email/), {
      target: { value: 'shared@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Mobile\/WhatsApp/), {
      target: { value: '+92 300 0000000' },
    });
    fireEvent.change(screen.getByLabelText(/Full Name/), {
      target: { value: 'Sample Applicant' },
    });

    selectInstitute();

    expect(screen.getByLabelText(/Official Email/)).toHaveValue('shared@example.com');
    expect(screen.getByLabelText(/Mobile\/WhatsApp/)).toHaveValue('+92 300 0000000');
    expect(screen.getByLabelText(/^Password/)).toHaveValue('');
    expect(screen.getByLabelText(/Confirm Password/)).toHaveValue('');

    fireEvent.change(screen.getByLabelText(/Institute name/), {
      target: { value: 'Sample Institute' },
    });
    fireEvent.change(screen.getByLabelText(/^Password/), {
      target: { value: 'InstitutePass1!' },
    });
    fireEvent.change(screen.getByLabelText(/Confirm Password/), {
      target: { value: 'InstitutePass1!' },
    });

    selectTrainer();

    expect(screen.queryByLabelText(/^Password/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Confirm Password/)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Institute name/)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Official Email/)).toHaveValue('shared@example.com');
    expect(screen.getByLabelText(/Mobile\/WhatsApp/)).toHaveValue('+92 300 0000000');
    expect(screen.getByLabelText(/Full Name/)).toHaveValue('');
  });

  it('clears password values and validation errors after switching away and back', async () => {
    render(<PartnerRegistrationForm />);
    selectInstitute();

    fireEvent.change(screen.getByLabelText(/^Password/), {
      target: { value: 'short' },
    });
    fireEvent.change(screen.getByLabelText(/Confirm Password/), {
      target: { value: 'different' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Submit Registration' }));

    expect(await screen.findByText('Passwords do not match.')).toBeInTheDocument();

    selectTrainer();
    selectInstitute();

    expect(screen.getByLabelText(/^Password/)).toHaveValue('');
    expect(screen.getByLabelText(/Confirm Password/)).toHaveValue('');
    expect(screen.queryByText('Passwords do not match.')).not.toBeInTheDocument();
    expect(screen.queryByText('Password must be at least 8 characters long.')).not.toBeInTheDocument();
  });

  it('shows the exact confirmation helper only for institutes', () => {
    render(<PartnerRegistrationForm />);

    expect(
      screen.queryByText(
        'You will be able to log in once the RE-DEFINE team approves your application.',
      ),
    ).not.toBeInTheDocument();

    selectInstitute();

    expect(
      screen.getByText(
        'You will be able to log in once the RE-DEFINE team approves your application.',
      ),
    ).toBeInTheDocument();
    expect(partnerRegistrationCopy.confirmPasswordHint).toBe(
      'You will be able to log in once the RE-DEFINE team approves your application.',
    );
  });

  it('requires the two institute passwords to match without sending anything', async () => {
    render(<PartnerRegistrationForm />);
    selectInstitute();
    fillInstituteForm();
    fireEvent.change(screen.getByLabelText(/Confirm Password/), {
      target: { value: 'DifferentPass1!' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Submit Registration' }));

    expect(await screen.findByText('Passwords do not match.')).toBeInTheDocument();
    expect(mockedInstituteSubmit).not.toHaveBeenCalled();
    expect(mockedTrainerSubmit).not.toHaveBeenCalled();
  });

  it('resolves the Other industry helper into the submitted industry', async () => {
    mockedInstituteSubmit.mockResolvedValue({ id: '3', message: 'Thank you' });

    render(<PartnerRegistrationForm />);
    selectInstitute();
    fillInstituteForm();
    fireEvent.change(screen.getByLabelText(/^Industry/), {
      target: { value: 'Other' },
    });
    fireEvent.change(screen.getByLabelText(/Please specify your industry/), {
      target: { value: 'Hospitality' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Submit Registration' }));

    await waitFor(() => {
      expect(mockedInstituteSubmit).toHaveBeenCalledTimes(1);
    });
    expect(mockedInstituteSubmit.mock.calls[0]![0]).toMatchObject({ industry: 'Hospitality' });
    expect(mockedInstituteSubmit.mock.calls[0]![0]).not.toHaveProperty('industryOther');
  });

  it('requires consent before the registration is sent', async () => {
    render(<PartnerRegistrationForm />);
    fillIndividualForm();
    fireEvent.click(screen.getByLabelText(/I consent/));

    fireEvent.click(screen.getByRole('button', { name: 'Submit Registration' }));

    expect(
      await screen.findByText('Please accept the consent checkbox to continue.'),
    ).toBeInTheDocument();
    expect(mockedTrainerSubmit).not.toHaveBeenCalled();
  });

  it('shows the friendly duplicate message for 409 responses', async () => {
    mockedTrainerSubmit.mockRejectedValue(new ApiError('duplicate', 409));

    render(<PartnerRegistrationForm />);
    fillIndividualForm();

    fireEvent.click(screen.getByRole('button', { name: 'Submit Registration' }));

    expect(await screen.findByText(formCopy.errors.duplicateTrainer)).toBeInTheDocument();
  });

  it('shows the institute duplicate message for 409 responses', async () => {
    mockedInstituteSubmit.mockRejectedValue(new ApiError('duplicate', 409));

    render(<PartnerRegistrationForm initialType="institute" />);
    fillInstituteForm();

    fireEvent.click(screen.getByRole('button', { name: 'Submit Registration' }));

    expect(await screen.findByText(formCopy.errors.duplicateInstitute)).toBeInTheDocument();
  });

  it('moves between registration types with the arrow keys without scrolling', () => {
    render(<PartnerRegistrationForm />);

    const trainer = screen.getByRole('radio', { name: 'Register as Trainer' });
    const institute = screen.getByRole('radio', { name: 'Register as Institute' });

    trainer.focus();
    const notPrevented = fireEvent.keyDown(trainer, { key: 'ArrowRight' });

    // `fireEvent` returns false when the default (page scroll) was prevented.
    expect(notPrevented).toBe(false);
    expect(institute).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByLabelText(/Institute name/)).toBeInTheDocument();

    fireEvent.keyDown(institute, { key: 'Home' });
    expect(trainer).toHaveAttribute('aria-checked', 'true');
  });
});
