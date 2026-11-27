import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useState } from 'react';
import { EMPTY_PROGRAM_IMAGE_VALUE, ProgramImageField, type ProgramImageValue } from './ProgramImageField';

function Harness({ currentImageUrl = null as string | null }) {
  const [value, setValue] = useState<ProgramImageValue>(EMPTY_PROGRAM_IMAGE_VALUE);
  return <ProgramImageField currentImageUrl={currentImageUrl} value={value} onChange={setValue} />;
}

describe('ProgramImageField', () => {
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:preview');
    URL.revokeObjectURL = vi.fn();
    class MockImage {
      naturalWidth = 1200;
      naturalHeight = 750;
      onload: null | (() => void) = null;
      onerror: null | (() => void) = null;
      set src(_v: string) { queueMicrotask(() => this.onload?.()); }
    }
    vi.stubGlobal('Image', MockImage as unknown as typeof Image);
  });

  afterEach(() => {
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    vi.restoreAllMocks();
  });

  it('creates a preview for a valid file and revokes it on replace/remove', async () => {
    const { container, unmount } = render(<Harness />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['img'], 'photo.jpg', { type: 'image/jpeg' });

    fireEvent.change(input, { target: { files: [file] } });
    await waitFor(() => expect(screen.getByAltText('Selected program image preview')).toBeInTheDocument());
    expect(URL.createObjectURL).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
    await waitFor(() => expect(screen.queryByAltText('Selected program image preview')).not.toBeInTheDocument());
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:preview');

    unmount();
  });

  it('shows validation message for invalid file and does not create preview', async () => {
    const { container } = render(<Harness />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File(['gif'], 'photo.gif', { type: 'image/gif' });

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Only JPEG, PNG, or WebP images are allowed.'));
    expect(screen.queryByAltText('Selected program image preview')).not.toBeInTheDocument();
  });
});
