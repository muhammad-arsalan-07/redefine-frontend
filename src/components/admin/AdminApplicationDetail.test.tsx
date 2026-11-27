import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import useSWR, { useSWRConfig } from 'swr';
import { AdminApplicationDetail } from './AdminApplicationDetail';
import { ApiError } from '@/lib/api/errors';
import type { InstituteApplicationDetail } from '@/types/admin';
import {
  issueInstituteTemporaryPassword,
  setInstituteAccountActive,
  updateContactMessage,
  updateInstituteApplication,
  updateTrainerApplication,
} from '@/lib/api/admin';

const { replaceMock, mutateMock, cacheMutateMock } = vi.hoisted(() => ({
  replaceMock: vi.fn(),
  mutateMock: vi.fn(),
  cacheMutateMock: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useParams: () => ({ id: 'record-1' }),
  useRouter: () => ({ replace: replaceMock }),
}));

vi.mock('swr', () => ({
  default: vi.fn(),
  useSWRConfig: vi.fn(),
}));

vi.mock('@/lib/api/admin', () => ({
  getContactMessage: vi.fn(),
  getInstituteApplication: vi.fn(),
  getTrainerApplication: vi.fn(),
  issueInstituteTemporaryPassword: vi.fn(),
  setInstituteAccountActive: vi.fn(),
  updateContactMessage: vi.fn(),
  updateInstituteApplication: vi.fn(),
  updateTrainerApplication: vi.fn(),
}));

const mockedUseSWR = vi.mocked(useSWR);
const mockedUseSWRConfig = vi.mocked(useSWRConfig);
const trainerApplication = {
  id: 'record-1',
  registrationType: 'individual' as const,
  displayName: 'Taylor Applicant',
  fullName: 'Taylor Applicant',
  email: 'taylor@example.com',
  phone: '+92 300 0000000',
  city: 'Karachi',
  professionalTitle: 'Leadership Coach',
  expertise: 'Leadership development',
  yearsOfExperience: 5,
  keySkills: ['Leadership', 'Facilitation'],
  qualifications: 'MBA',
  introduction: 'A professional introduction.',
  profileUrl: 'https://example.com/profile',
  consentAccepted: true,
  status: 'pending' as const,
  adminNotes: '',
  createdAt: '2026-11-12T10:00:00.000Z',
  updatedAt: '2026-11-12T10:00:00.000Z',
};
const trainerInstituteApplication = {
  id: 'record-2',
  registrationType: 'institute' as const,
  displayName: 'Alpha Institute',
  organizationName: 'Alpha Institute',
  email: 'alpha@example.com',
  phone: '+92 21 00000000',
  city: 'Lahore',
  industryFocus: 'Corporate training',
  organizationSize: '51-200' as const,
  registrationNumber: 'SECP-654321',
  keySkills: [] as string[],
  introduction: 'We design and deliver practical corporate training programs.',
  consentAccepted: true,
  status: 'pending' as const,
  adminNotes: '',
  createdAt: '2026-11-13T10:00:00.000Z',
  updatedAt: '2026-11-13T10:00:00.000Z',
};
const phase2InstituteApplication = {
  id: 'record-3',
  companyName: 'Beta Institute',
  contactPersonName: 'Beta Contact',
  email: 'beta@example.com',
  phone: '+92 21 11111111',
  industry: 'Technology & Software',
  requirements: 'We need leadership training for our newly appointed managers.',
  message: 'Prefer on-site delivery in Lahore.',
  consentAccepted: true,
  status: 'pending' as const,
  adminNotes: '',
  createdAt: '2026-11-14T10:00:00.000Z',
  updatedAt: '2026-11-14T10:00:00.000Z',
};
const phase4InstituteApplication: InstituteApplicationDetail = {
  id: 'record-3',
  companyName: 'Beta Institute',
  contactPersonName: 'Beta Contact',
  email: 'beta@example.com',
  phone: '+92 21 11111111',
  industry: 'Technology & Software',
  requirements: 'We need leadership training for our newly appointed managers.',
  message: 'Prefer on-site delivery in Lahore.',
  consentAccepted: true,
  status: 'pending' as const,
  reviewNote: 'Check registration documents.',
  adminNotes: 'Follow up next week.',
  hasPassword: true,
  isActive: true,
  approvedAt: '2026-11-15T10:00:00.000Z',
  mustChangePassword: false,
  createdAt: '2026-11-14T10:00:00.000Z',
  updatedAt: '2026-11-15T10:00:00.000Z',
};
const contactMessage = {
  id: 'record-1',
  name: 'Taylor Sender',
  email: 'taylor@example.com',
  subject: 'An inquiry',
  message: '<script>alert("message")</script>',
  consentAccepted: true,
  status: 'new' as const,
  createdAt: '2026-11-12T10:00:00.000Z',
};

function setSWRData(
  data:
    | typeof trainerApplication
    | typeof trainerInstituteApplication
    | typeof phase2InstituteApplication
    | typeof phase4InstituteApplication
    | typeof contactMessage,
) {
  mockedUseSWR.mockReturnValue({
    data,
    error: undefined,
    isLoading: false,
    mutate: mutateMock,
  } as never);
}

describe('AdminApplicationDetail', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedUseSWRConfig.mockReturnValue({ mutate: cacheMutateMock } as never);
    setSWRData(trainerApplication);
    vi.mocked(updateTrainerApplication).mockResolvedValue(trainerApplication);
    vi.mocked(updateInstituteApplication).mockResolvedValue(phase4InstituteApplication);
    vi.mocked(setInstituteAccountActive).mockResolvedValue(phase4InstituteApplication);
    vi.mocked(issueInstituteTemporaryPassword).mockResolvedValue({
      temporaryPassword: 'one-time-password-123',
    });
  });

  it('sends the selected application status to the API', async () => {
    render(<AdminApplicationDetail resource="trainers" />);

    fireEvent.change(screen.getByLabelText('Application status'), {
      target: { value: 'approved' },
    });

    await waitFor(() => {
      expect(updateTrainerApplication).toHaveBeenCalledWith('record-1', {
        status: 'approved',
      });
    });
  });

  it('saves admin notes using the notes-only update payload', async () => {
    render(<AdminApplicationDetail resource="trainers" />);

    fireEvent.change(screen.getByLabelText('Admin notes'), {
      target: { value: 'Contacted by phone.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save notes' }));

    await waitFor(() => {
      expect(updateTrainerApplication).toHaveBeenCalledWith('record-1', {
        adminNotes: 'Contacted by phone.',
      });
    });
  });

  it('marks a message handled and renders a script payload as plain text', async () => {
    setSWRData(contactMessage);
    vi.mocked(updateContactMessage).mockResolvedValue({
      ...contactMessage,
      status: 'handled',
    });
    const { container } = render(<AdminApplicationDetail resource="messages" />);

    expect(screen.getByText(contactMessage.message)).toBeInTheDocument();
    expect(container.querySelector('script')).toBeNull();
    fireEvent.change(screen.getByLabelText('Message status'), {
      target: { value: 'handled' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Mark as handled' }));

    await waitFor(() => {
      expect(updateContactMessage).toHaveBeenCalledWith('record-1', {
        status: 'handled',
      });
    });
  });

  it('links only an http(s) profile URL with safe target attributes', () => {
    render(<AdminApplicationDetail resource="trainers" />);

    const link = screen.getByRole('link', { name: 'Open profile' });
    expect(link).toHaveAttribute('href', 'https://example.com/profile');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer nofollow');
  });

  it('shows individual labels, skills as chips and legacy fields when present', () => {
    render(<AdminApplicationDetail resource="trainers" />);

    expect(screen.getByText('Individual')).toBeInTheDocument();
    expect(screen.getByText('Full name')).toBeInTheDocument();
    expect(screen.getByText('Professional title')).toBeInTheDocument();
    expect(screen.getByText('Primary specialization')).toBeInTheDocument();
    expect(screen.getByText('Professional bio')).toBeInTheDocument();
    expect(screen.getByText('Leadership')).toBeInTheDocument();
    expect(screen.getByText('Facilitation')).toBeInTheDocument();
    expect(screen.getByText('Qualifications (legacy)')).toBeInTheDocument();
    expect(screen.getByText('Profile URL (legacy)')).toBeInTheDocument();
    expect(screen.queryByText('Company overview & mission')).not.toBeInTheDocument();
  });

  it('shows institute labels and hides individual and legacy fields', () => {
    setSWRData(trainerInstituteApplication);
    render(<AdminApplicationDetail resource="trainers" />);

    expect(screen.getByText('Institute')).toBeInTheDocument();
    expect(screen.getByText('Company / Institute name')).toBeInTheDocument();
    expect(screen.getByText('Industry focus')).toBeInTheDocument();
    expect(screen.getByText('Organization size')).toBeInTheDocument();
    expect(screen.getByText('Registration / SECP / NTN')).toBeInTheDocument();
    expect(screen.getByText('Company overview & mission')).toBeInTheDocument();
    expect(screen.getAllByText('Alpha Institute').length).toBeGreaterThan(0);
    expect(screen.queryByText('Full name')).not.toBeInTheDocument();
    expect(screen.queryByText('Professional bio')).not.toBeInTheDocument();
    expect(screen.queryByText('Key skills')).not.toBeInTheDocument();
    expect(screen.queryByText('Qualifications (legacy)')).not.toBeInTheDocument();
    expect(screen.queryByText('Profile URL (legacy)')).not.toBeInTheDocument();
  });

  it('uses the Phase 2 institute API and labels for the business resource', async () => {
    setSWRData(phase2InstituteApplication);
    render(<AdminApplicationDetail resource="business" id="record-3" />);

    expect(screen.getByText('Institute name')).toBeInTheDocument();
    expect(screen.getByText('Contact person')).toBeInTheDocument();
    expect(screen.getByText('Industry')).toBeInTheDocument();
    expect(screen.getByText('Requirements')).toBeInTheDocument();
    expect(screen.getAllByText('Beta Institute').length).toBeGreaterThan(0);
    expect(screen.getAllByText('beta@example.com').length).toBeGreaterThan(0);
    expect(screen.queryByText('Full name')).not.toBeInTheDocument();
    expect(screen.queryByText('Industry focus')).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Application status'), {
      target: { value: 'approved' },
    });
    await waitFor(() => {
      expect(updateInstituteApplication).toHaveBeenCalledWith('record-3', {
        status: 'approved',
      });
    });

    fireEvent.change(screen.getByLabelText('Admin notes'), {
      target: { value: 'Contacted the institute team.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save notes' }));
    await waitFor(() => {
      expect(updateInstituteApplication).toHaveBeenCalledWith('record-3', {
        adminNotes: 'Contacted the institute team.',
      });
    });
    expect(updateTrainerApplication).not.toHaveBeenCalled();
  });

  it('sends approve and reject decisions with an optional plain-text review note', async () => {
    setSWRData(phase4InstituteApplication);
    render(<AdminApplicationDetail resource="business" id="record-3" />);

    fireEvent.change(screen.getByLabelText('Review note (optional)'), {
      target: { value: '  Verify documents.  ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));

    await waitFor(() => {
      expect(updateInstituteApplication).toHaveBeenCalledWith('record-3', {
        status: 'approved',
        reviewNote: 'Verify documents.',
      });
    });

    fireEvent.click(screen.getByRole('button', { name: 'Reject' }));

    await waitFor(() => {
      expect(updateInstituteApplication).toHaveBeenCalledWith('record-3', {
        status: 'rejected',
        reviewNote: 'Verify documents.',
      });
    });
  });

  it('requires confirmation before suspending an active institute account', async () => {
    setSWRData(phase4InstituteApplication);
    render(<AdminApplicationDetail resource="business" id="record-3" />);

    fireEvent.click(screen.getByRole('button', { name: 'Suspend' }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAccessibleName('Suspend institute account?');
    expect(dialog).toHaveTextContent(
      'The account will be marked Suspended until you reactivate it.',
    );

    fireEvent.click(within(dialog).getByRole('button', { name: 'Suspend' }));

    await waitFor(() => {
      expect(setInstituteAccountActive).toHaveBeenCalledWith('record-3', { isActive: false });
    });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('requires confirmation before reactivating a suspended institute account', async () => {
    setSWRData({ ...phase4InstituteApplication, isActive: false });
    render(<AdminApplicationDetail resource="business" id="record-3" />);

    fireEvent.click(screen.getByRole('button', { name: 'Reactivate' }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAccessibleName('Reactivate institute account?');
    expect(dialog).toHaveTextContent('The account will be marked Active again.');

    fireEvent.click(within(dialog).getByRole('button', { name: 'Reactivate' }));

    await waitFor(() => {
      expect(setInstituteAccountActive).toHaveBeenCalledWith('record-3', { isActive: true });
    });
  });

  it('reveals the one-time password only after confirmation and clears it on close', async () => {
    setSWRData(phase4InstituteApplication);
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: writeTextMock },
    });

    render(<AdminApplicationDetail resource="business" id="record-3" />);

    fireEvent.click(screen.getByRole('button', { name: 'Generate temporary password' }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('This replaces the current password.');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Generate' }));

    const reveal = await screen.findByRole('region', { name: 'Temporary password' });
    expect(issueInstituteTemporaryPassword).toHaveBeenCalledWith('record-3');
    expect(reveal).toHaveTextContent('It will not be shown again.');
    expect(reveal).toHaveTextContent('one-time-password-123');
    expect(mutateMock).toHaveBeenCalledWith();
    expect(mutateMock).not.toHaveBeenCalledWith(
      expect.objectContaining({ temporaryPassword: 'one-time-password-123' }),
    );

    fireEvent.click(within(reveal).getByRole('button', { name: 'Copy' }));
    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith('one-time-password-123');
    });

    fireEvent.click(within(reveal).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('region', { name: 'Temporary password' })).not.toBeInTheDocument();
  });

  it('reports when the one-time password cannot be copied', async () => {
    setSWRData(phase4InstituteApplication);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: undefined,
    });

    render(<AdminApplicationDetail resource="business" id="record-3" />);

    fireEvent.click(screen.getByRole('button', { name: 'Generate temporary password' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Generate' }));
    const reveal = await screen.findByRole('region', { name: 'Temporary password' });
    fireEvent.click(within(reveal).getByRole('button', { name: 'Copy' }));

    expect(
      screen.getByText('Copy is unavailable. Select the password and copy it manually.'),
    ).toBeInTheDocument();
  });

  it('shows institute approval and account fields as plain text without password data', () => {
    const unsafeName = '<img src=x onerror="alert(1)">';
    const unsafeNote = '<script>alert("note")</script>';
    setSWRData({
      ...phase4InstituteApplication,
      companyName: unsafeName,
      reviewNote: unsafeNote,
      status: 'approved',
      hasPassword: false,
      isActive: false,
      mustChangePassword: true,
    });

    const { container } = render(<AdminApplicationDetail resource="business" id="record-3" />);

    expect(screen.getByText('Registration type').parentElement).toHaveTextContent('Institute');
    expect(screen.getByText('Institute name').parentElement).toHaveTextContent(unsafeName);
    expect(screen.getByText('Contact person').parentElement).toHaveTextContent('Beta Contact');
    expect(screen.getByText('Phone').parentElement).toHaveTextContent('+92 21 11111111');
    expect(screen.getByText('Industry').parentElement).toHaveTextContent('Technology & Software');
    expect(screen.getByText('Requirements').parentElement).toHaveTextContent(
      'We need leadership training',
    );
    expect(screen.getByText('Additional message').parentElement).toHaveTextContent(
      'Prefer on-site delivery',
    );
    expect(screen.getByText('Consent accepted').parentElement).toHaveTextContent('Yes');
    expect(screen.getByText('Review note').parentElement).toHaveTextContent(unsafeNote);
    expect(screen.getAllByText('Admin notes')[0].parentElement).toHaveTextContent(
      'Follow up next week.',
    );
    expect(screen.getByText('Approved at')).toBeInTheDocument();
    expect(screen.getByText('Account state').parentElement).toHaveTextContent('Suspended');
    expect(screen.getByText('Password set').parentElement).toHaveTextContent('No');
    expect(screen.getByText('Must change password').parentElement).toHaveTextContent('Yes');
    expect(screen.getByText('No password')).toBeInTheDocument();
    expect(screen.getAllByText(unsafeName).length).toBeGreaterThan(0);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('script')).toBeNull();
    expect(container).not.toHaveTextContent('passwordHash');
    expect(container).not.toHaveTextContent('one-time-password-123');
  });

  it('redirects to login when a suspension request is unauthorized', async () => {
    setSWRData(phase4InstituteApplication);
    vi.mocked(setInstituteAccountActive).mockRejectedValueOnce(new ApiError('Unauthorized', 401));
    render(<AdminApplicationDetail resource="business" id="record-3" />);

    fireEvent.click(screen.getByRole('button', { name: 'Suspend' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Suspend' }));

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith('/admin/login');
    });
  });

  it('redirects to login when a temporary password request is unauthorized', async () => {
    setSWRData(phase4InstituteApplication);
    vi.mocked(issueInstituteTemporaryPassword).mockRejectedValueOnce(
      new ApiError('Unauthorized', 401),
    );
    render(<AdminApplicationDetail resource="business" id="record-3" />);

    fireEvent.click(screen.getByRole('button', { name: 'Generate temporary password' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Generate' }));

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith('/admin/login');
    });
  });
});
