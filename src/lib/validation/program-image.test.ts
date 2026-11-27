import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  PROGRAM_IMAGE_HELPER,
  PROGRAM_IMAGE_MAX_BYTES,
  validateProgramImageFile,
} from './program-image';

const originalImage = globalThis.Image;
const originalCreateObjectURL = URL.createObjectURL;
const originalRevokeObjectURL = URL.revokeObjectURL;

function mockImageLoad(width: number, height: number) {
  class MockImage {
    naturalWidth = 0;
    naturalHeight = 0;
    onload: null | (() => void) = null;
    onerror: null | (() => void) = null;
    set src(_value: string) {
      this.naturalWidth = width;
      this.naturalHeight = height;
      queueMicrotask(() => this.onload?.());
    }
  }
  vi.stubGlobal('Image', MockImage as unknown as typeof Image);
}

function mockImageError() {
  class MockImage {
    onload: null | (() => void) = null;
    onerror: null | (() => void) = null;
    set src(_value: string) {
      queueMicrotask(() => this.onerror?.());
    }
  }
  vi.stubGlobal('Image', MockImage as unknown as typeof Image);
}

describe('validateProgramImageFile', () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:preview');
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    globalThis.Image = originalImage;
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
  });

  it('exports the helper text', () => {
    expect(PROGRAM_IMAGE_HELPER).toBe('Images are cropped to 16:10 (1200x750). Max 5 MB.');
  });

  it('rejects unsupported file types', async () => {
    const file = new File(['gif'], 'image.gif', { type: 'image/gif' });
    await expect(validateProgramImageFile(file)).resolves.toBe(
      'Only JPEG, PNG, or WebP images are allowed.',
    );
  });

  it('rejects files larger than 5 MB', async () => {
    const file = new File([new Uint8Array(PROGRAM_IMAGE_MAX_BYTES + 1)], 'big.jpg', {
      type: 'image/jpeg',
    });
    await expect(validateProgramImageFile(file)).resolves.toBe('Image must be 5 MB or smaller.');
  });

  it('rejects files that cannot be decoded', async () => {
    mockImageError();
    const file = new File(['bad'], 'bad.jpg', { type: 'image/jpeg' });
    await expect(validateProgramImageFile(file)).resolves.toBe(
      'The selected file could not be read as an image.',
    );
  });

  it('rejects images smaller than 600x375', async () => {
    mockImageLoad(599, 375);
    const file = new File(['img'], 'small.jpg', { type: 'image/jpeg' });
    await expect(validateProgramImageFile(file)).resolves.toBe(
      'Image must be at least 600x375 pixels.',
    );
  });

  it('accepts a valid image', async () => {
    mockImageLoad(1200, 750);
    const file = new File(['img'], 'ok.webp', { type: 'image/webp' });
    await expect(validateProgramImageFile(file)).resolves.toBeNull();
  });
});
