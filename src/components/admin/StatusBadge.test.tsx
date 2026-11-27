import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusBadge } from './StatusBadge';

describe('StatusBadge', () => {
  it('renders pending with warn styling and label', () => {
    render(<StatusBadge status="pending" />);
    const badge = screen.getByText('Pending');
    expect(badge).toBeInTheDocument();
    expect(badge.className).toContain('text-warn');
  });

  it('renders contacted with info styling and label', () => {
    render(<StatusBadge status="contacted" />);
    const badge = screen.getByText('Contacted');
    expect(badge).toBeInTheDocument();
    expect(badge.className).toContain('text-info');
  });

  it('renders approved with success styling and label', () => {
    render(<StatusBadge status="approved" />);
    const badge = screen.getByText('Approved');
    expect(badge).toBeInTheDocument();
    expect(badge.className).toContain('text-success');
  });

  it('renders rejected with danger styling and label', () => {
    render(<StatusBadge status="rejected" />);
    const badge = screen.getByText('Rejected');
    expect(badge).toBeInTheDocument();
    expect(badge.className).toContain('text-danger');
  });

  it('renders new contact status with info styling', () => {
    render(<StatusBadge status="new" />);
    const badge = screen.getByText('New');
    expect(badge).toBeInTheDocument();
    expect(badge.className).toContain('text-info');
  });

  it('renders handled contact status with success styling', () => {
    render(<StatusBadge status="handled" />);
    const badge = screen.getByText('Handled');
    expect(badge).toBeInTheDocument();
    expect(badge.className).toContain('text-success');
  });
});
