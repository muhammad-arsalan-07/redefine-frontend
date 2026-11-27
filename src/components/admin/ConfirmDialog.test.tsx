import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from './ConfirmDialog';

describe('ConfirmDialog', () => {
  it('renders nothing when closed', () => {
    const { container } = render(
      <ConfirmDialog
        open={false}
        title="Suspend institute account?"
        description="The account will be suspended."
        confirmLabel="Suspend"
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('exposes the title and description and handles confirm and cancel', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <ConfirmDialog
        open
        title="Suspend institute account?"
        description="The account will be marked Suspended until you reactivate it."
        confirmLabel="Suspend"
        cancelLabel="Keep active"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAccessibleName('Suspend institute account?');
    expect(dialog).toHaveTextContent(
      'The account will be marked Suspended until you reactivate it.',
    );

    fireEvent.click(within(dialog).getByRole('button', { name: 'Keep active' }));
    expect(onCancel).toHaveBeenCalledTimes(1);

    fireEvent.click(within(dialog).getByRole('button', { name: 'Suspend' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('renders user text as plain text and cancels on Escape', () => {
    const unsafeTitle = '<img src=x onerror="alert(1)">';
    const unsafeDescription = '<script>alert("description")</script>';
    const onCancel = vi.fn();
    const { container } = render(
      <ConfirmDialog
        open
        title={unsafeTitle}
        description={unsafeDescription}
        confirmLabel="Continue"
        onConfirm={vi.fn()}
        onCancel={onCancel}
      />,
    );

    expect(screen.getByText(unsafeTitle)).toBeInTheDocument();
    expect(screen.getByText(unsafeDescription)).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('script')).toBeNull();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('disables both actions while confirming', () => {
    render(
      <ConfirmDialog
        open
        title="Generate temporary password?"
        description="The new password will be shown once."
        confirmLabel="Generate"
        isConfirming
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('button', { name: 'Generate' })).toBeDisabled();
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toBeDisabled();
  });
});
