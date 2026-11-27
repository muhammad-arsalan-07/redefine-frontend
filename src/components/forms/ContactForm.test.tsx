import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { formCopy } from '@/data/forms';
import { ApiError } from '@/lib/api/errors';
import { fetchPublicProgramBySlug, submitContact } from '@/lib/api/public';
import { ContactForm } from './ContactForm';

const { searchParamsMock } = vi.hoisted(() => ({ searchParamsMock: vi.fn() }));

vi.mock('next/navigation', () => ({
  useSearchParams: () => searchParamsMock(),
}));

vi.mock('@/lib/api/public', () => ({
  submitContact: vi.fn(),
  submitTrainerApplication: vi.fn(),
  submitInstituteApplication: vi.fn(),
  fetchPublicProgramBySlug: vi.fn(),
}));

const mockedSubmitContact = vi.mocked(submitContact);
const mockedFetchProgram = vi.mocked(fetchPublicProgramBySlug);

function fillContactForm({ consent = true }: { consent?: boolean } = {}) {
  fireEvent.change(screen.getByLabelText(/Full name/), {
    target: { value: 'Sample Sender' },
  });
  fireEvent.change(screen.getByLabelText(/E-mail address/), {
    target: { value: 'sender@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/Phone number/), {
    target: { value: '+92 321 0000000' },
  });
  fireEvent.change(screen.getByLabelText(/Subject/), {
    target: { value: 'Leadership workshop enquiry' },
  });
  fireEvent.change(screen.getByLabelText(/Message/), {
    target: { value: 'Hello, we would like to know about your leadership programs.' },
  });

  if (consent) {
    fireEvent.click(screen.getByLabelText(/I consent/));
  }
}

describe('ContactForm', () => {
  beforeEach(() => {
    searchParamsMock.mockReturnValue(new URLSearchParams());
    mockedSubmitContact.mockReset();
    mockedFetchProgram.mockReset();
    mockedFetchProgram.mockResolvedValue(null);
  });

  it('sends the message and replaces the form with the thank-you panel', async () => {
    mockedSubmitContact.mockResolvedValue({ id: '1', message: 'Thank you' });

    render(<ContactForm />);
    fillContactForm();

    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => {
      expect(mockedSubmitContact).toHaveBeenCalledTimes(1);
    });

    expect(
      await screen.findByText('Thank you! The RE-DEFINE team will contact you.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Send message' })).not.toBeInTheDocument();
  });

  it('never mentions accounts, logins or dashboards', async () => {
    mockedSubmitContact.mockResolvedValue({ id: '1', message: 'Thank you' });

    const { container } = render(<ContactForm />);
    fillContactForm();

    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => {
      expect(mockedSubmitContact).toHaveBeenCalled();
    });

    await screen.findByText('Thank you! The RE-DEFINE team will contact you.');

    const text = container.textContent?.toLowerCase() ?? '';
    expect(text).not.toContain('dashboard');
    expect(text).not.toContain('log in');
    expect(text).not.toContain('sign in');
  });

  it('maps 422 validation details back to the matching field', async () => {
    mockedSubmitContact.mockRejectedValue(
      new ApiError('Validation failed', 422, {
        details: [{ field: 'email', messages: ['email must be a valid email address'] }],
      }),
    );

    render(<ContactForm />);
    fillContactForm();

    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    const error = await screen.findByText('email must be a valid email address');
    const emailInput = screen.getByLabelText(/E-mail address/);

    expect(emailInput).toHaveAttribute('aria-invalid', 'true');
    expect(emailInput.getAttribute('aria-describedby')).toContain(error.id);
  });

  it('shows the friendly duplicate-free rate limit message for 429 responses', async () => {
    mockedSubmitContact.mockRejectedValue(new ApiError('Throttled', 429));

    render(<ContactForm />);
    fillContactForm();

    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    expect(
      await screen.findByText('Too many attempts, please try again later.'),
    ).toBeInTheDocument();
  });

  it('shows a generic message with a retry action when the request fails', async () => {
    mockedSubmitContact.mockRejectedValue(new ApiError('boom', 0, { code: 'NETWORK_ERROR' }));

    render(<ContactForm />);
    fillContactForm();

    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    expect(await screen.findByText('Something went wrong. Please try again.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: formCopy.errors.retry })).toBeInTheDocument();
  });

  it('does not send anything until the consent checkbox is ticked', async () => {
    render(<ContactForm />);
    fillContactForm({ consent: false });

    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    expect(
      await screen.findByText('Please accept the consent checkbox to continue.'),
    ).toBeInTheDocument();
    expect(mockedSubmitContact).not.toHaveBeenCalled();
  });

  it('prefills the subject for a known program slug', async () => {
    searchParamsMock.mockReturnValue(new URLSearchParams('program=advanced-leadership'));
    mockedFetchProgram.mockResolvedValueOnce({
      id: 'p1',
      slug: 'advanced-leadership',
      title: 'Advanced Leadership',
      description: 'desc',
      shortDescription: 'short',
      category: { id: 'c1', name: 'Open Enrollment', slug: 'open-enrollment' },
      location: { id: 'l1', name: 'Karachi', slug: 'karachi' },
      imageUrl: null,
    } as never);

    render(<ContactForm />);

    await waitFor(() => {
      expect(screen.getByLabelText(/Subject/)).toHaveValue('Enquiry: Advanced Leadership');
    });
  });

  it('ignores an unknown program slug', async () => {
    searchParamsMock.mockReturnValue(new URLSearchParams('program=not-a-real-program'));
    mockedFetchProgram.mockResolvedValueOnce(null);

    render(<ContactForm />);

    await waitFor(() => {
      expect(mockedFetchProgram).toHaveBeenCalledWith('not-a-real-program');
    });
    expect(screen.getByLabelText(/Subject/)).toHaveValue('');
  });

  it('disables the submit button while the request is pending', async () => {
    let resolveSubmit: ((value: { id: string; message: string }) => void) | undefined;
    mockedSubmitContact.mockReturnValue(
      new Promise((resolve) => {
        resolveSubmit = resolve;
      }),
    );

    render(<ContactForm />);
    fillContactForm();

    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Sending/ })).toBeDisabled();
    });

    await act(async () => {
      resolveSubmit?.({ id: '1', message: 'Thank you' });
    });

    await screen.findByText('Thank you! The RE-DEFINE team will contact you.');
  });

  it('keeps the honeypot field hidden from users and assistive technology', () => {
    const { container } = render(<ContactForm />);

    const honeypot = container.querySelector('input[name="website"]');

    expect(honeypot).not.toBeNull();
    expect(honeypot).toHaveAttribute('tabindex', '-1');
    expect(honeypot).toHaveAttribute('autocomplete', 'off');
    expect(honeypot?.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
