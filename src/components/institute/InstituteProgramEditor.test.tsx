import type { ReactNode } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SWRConfig } from 'swr';
import { getInstituteProgram, getInstituteProgramOptions } from '@/lib/api/institute';
import { ApiError } from '@/lib/api/errors';
import type { InstituteProgram } from '@/types/institute';
import { InstituteProgramEditor } from './InstituteProgramEditor';

const mockReplace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace, push: vi.fn(), refresh: vi.fn() }),
}));

vi.mock('@/lib/api/institute', () => ({
  getInstituteProgram: vi.fn(),
  createInstituteProgram: vi.fn(),
  updateInstituteProgram: vi.fn(),
  deleteInstituteProgram: vi.fn(),
  getInstituteProgramOptions: vi.fn(),
}));

const mockedGet = vi.mocked(getInstituteProgram);
const mockedGetOptions = vi.mocked(getInstituteProgramOptions);

function renderWithSwr(ui: ReactNode) {
  return render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>{ui}</SWRConfig>,
  );
}

const program: InstituteProgram = {
  id: 'prog-001',
  title: 'Leadership Essentials',
  slug: 'leadership-essentials-abc123',
  category: { id: 'cat-open', name: 'Open Enrollment Programs' },
  description: 'A practical leadership program for emerging managers in growing teams.',
  shortDescription: 'A practical leadership program.',
  startDate: '2026-12-01T00:00:00.000Z',
  startTime: '09:30',
  location: { id: 'loc-lahore', name: 'Lahore' },
  totalSeats: 30,
  totalDays: 2,
  price: 15000,
  currency: 'PKR',
  source: 'institute',
  status: 'approved',
  isPublished: true,
    imageUrl: null,
};

describe('InstituteProgramEditor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedGetOptions.mockResolvedValue({
      categories: [{ id: 'cat-open', name: 'Open Enrollment Programs' }],
      locations: [{ id: 'loc-lahore', name: 'Lahore' }],
    });
  });

  it('loads the owned program into the edit form', async () => {
    mockedGet.mockResolvedValueOnce(program);

    renderWithSwr(<InstituteProgramEditor id="prog-001" />);

    expect(screen.getByRole('status', { name: 'Loading program' })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByLabelText('Program Name')).toHaveValue('Leadership Essentials');
    });
    expect(
      screen.getByText('Editing an approved or rejected program (including its image) sends it back for review.'),
    ).toBeInTheDocument();
    expect(mockedGet).toHaveBeenCalledWith('prog-001');
  });

  it('redirects to the institute login page on a 401', async () => {
    mockedGet.mockRejectedValueOnce(new ApiError('Unauthorized', 401));

    renderWithSwr(<InstituteProgramEditor id="prog-001" />);

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/institute/login');
    });
    expect(screen.queryByText('Edit Program')).not.toBeInTheDocument();
  });
});
