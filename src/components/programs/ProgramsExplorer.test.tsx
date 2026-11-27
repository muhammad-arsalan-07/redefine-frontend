import type { ReactNode } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { SWRConfig } from 'swr';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchPublicProgramFilterOptions, fetchPublicPrograms } from '@/lib/api/public';
import { ProgramsExplorer } from './ProgramsExplorer';

const replaceMock = vi.fn();
let searchParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
  usePathname: () => '/programs',
  useRouter: () => ({ replace: replaceMock }),
  useSearchParams: () => searchParams,
}));

vi.mock('@/lib/api/public', () => ({
  fetchPublicPrograms: vi.fn(),
  fetchPublicProgramFilterOptions: vi.fn(),
}));

const programsMock = vi.mocked(fetchPublicPrograms);
const optionsMock = vi.mocked(fetchPublicProgramFilterOptions);

function wrapper({ children }: { children: ReactNode }) {
  return <SWRConfig value={{ provider: () => new Map() }}>{children}</SWRConfig>;
}

const programs = [
  {
    id: 'p1',
    slug: 'leadership-lab',
    title: 'Leadership Lab',
    description: 'desc',
    shortDescription: 'short',
    category: { id: 'c1', name: 'Open Enrollment', slug: 'open-enrollment' },
    location: { id: 'l1', name: 'Karachi', slug: 'karachi' },
    imageUrl: null,
  },
  {
    id: 'p2',
    slug: 'ai-finance',
    title: 'AI for Finance',
    description: 'desc',
    shortDescription: 'short',
    category: { id: 'c2', name: 'AI & Digital Future', slug: 'ai-digital-future' },
    location: { id: 'l2', name: 'Lahore', slug: 'lahore' },
    imageUrl: null,
  },
];

const filterOptions = {
  categories: [
    { id: 'c1', name: 'Open Enrollment', slug: 'open-enrollment' },
    { id: 'c2', name: 'AI & Digital Future', slug: 'ai-digital-future' },
  ],
  locations: [
    { id: 'l1', name: 'Karachi', slug: 'karachi' },
    { id: 'l2', name: 'Lahore', slug: 'lahore' },
  ],
};

describe('ProgramsExplorer', () => {
  beforeEach(() => {
    replaceMock.mockReset();
    searchParams = new URLSearchParams();
    programsMock.mockReset();
    optionsMock.mockReset();
    programsMock.mockResolvedValue(programs);
    optionsMock.mockResolvedValue(filterOptions);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders programs and filters by name with debounced URL update', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<ProgramsExplorer />, { wrapper });

    expect(await screen.findByRole('heading', { name: 'Leadership Lab' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Program name'), { target: { value: 'AI' } });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });

    expect(replaceMock).toHaveBeenCalled();
    const lastUrl = String(replaceMock.mock.calls.at(-1)?.[0]);
    expect(lastUrl).toContain('q=AI');
  });

  it('reads filters from URL and writes category/location params', async () => {
    searchParams = new URLSearchParams('q=leadership&category=open-enrollment&location=karachi');
    render(<ProgramsExplorer />, { wrapper });

    expect(await screen.findByText('Showing 1 of 2 programs')).toBeInTheDocument();
    expect(screen.getByLabelText('Program name')).toHaveValue('leadership');

    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'ai-digital-future' } });
    await waitFor(() => expect(replaceMock).toHaveBeenCalled());
    const lastUrl = String(replaceMock.mock.calls.at(-1)?.[0]);
    expect(lastUrl).toContain('category=ai-digital-future');
  });

  it('falls back to All for unknown slugs without errors', async () => {
    searchParams = new URLSearchParams('category=unknown&location=missing');
    render(<ProgramsExplorer />, { wrapper });

    expect(await screen.findByText('Showing 2 of 2 programs')).toBeInTheDocument();
    await waitFor(() => expect(replaceMock).toHaveBeenCalled());
    const lastUrl = String(replaceMock.mock.calls.at(-1)?.[0]);
    expect(lastUrl).not.toContain('category=unknown');
    expect(lastUrl).not.toContain('location=missing');
  });

  it('shows no-match empty state with clear action', async () => {
    searchParams = new URLSearchParams('q=nonexistent');
    render(<ProgramsExplorer />, { wrapper });

    expect(await screen.findByText('No programs match your filters')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Clear filters' })[0]!);
    expect(replaceMock).toHaveBeenCalledWith('/programs', { scroll: false });
  });

  it('does not make extra network calls when filters change', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(<ProgramsExplorer />, { wrapper });
    await screen.findByRole('heading', { name: 'Leadership Lab' });

    const programCalls = programsMock.mock.calls.length;
    const optionCalls = optionsMock.mock.calls.length;

    fireEvent.change(screen.getByLabelText('Program name'), { target: { value: 'AI' } });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'ai-digital-future' } });
    fireEvent.change(screen.getByLabelText('Location'), { target: { value: 'lahore' } });

    expect(programsMock.mock.calls.length).toBe(programCalls);
    expect(optionsMock.mock.calls.length).toBe(optionCalls);
  });

  it('exposes accessible labels and live result count', async () => {
    render(<ProgramsExplorer />, { wrapper });
    await screen.findByRole('heading', { name: 'Leadership Lab' });

    expect(screen.getByLabelText('Program name')).toBeInTheDocument();
    expect(screen.getByLabelText('Category')).toBeInTheDocument();
    expect(screen.getByLabelText('Location')).toBeInTheDocument();
    expect(screen.getByText('Showing 2 of 2 programs')).toHaveAttribute('aria-live', 'polite');
  });

  it('shows empty state when no programs exist', async () => {
    programsMock.mockResolvedValueOnce([]);
    render(<ProgramsExplorer />, { wrapper });
    expect(await screen.findByText('No programs available yet.')).toBeInTheDocument();
  });

  it('shows error with retry', async () => {
    programsMock.mockRejectedValueOnce(new Error('offline'));
    render(<ProgramsExplorer />, { wrapper });

    expect(await screen.findByText('Unable to load programs')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => expect(programsMock).toHaveBeenCalledTimes(2));
  });
});
