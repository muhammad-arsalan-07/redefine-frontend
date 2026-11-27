export const PROGRAM_IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp';
export const PROGRAM_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const PROGRAM_IMAGE_MIN_WIDTH = 600;
export const PROGRAM_IMAGE_MIN_HEIGHT = 375;
export const PROGRAM_IMAGE_HELPER =
  'Images are cropped to 16:10 (1200x750). Max 5 MB.';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

function loadImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Image could not be decoded'));
    };
    image.src = url;
  });
}

export async function validateProgramImageFile(file: File): Promise<string | null> {
  if (!ALLOWED_TYPES.has(file.type)) {
    return 'Only JPEG, PNG, or WebP images are allowed.';
  }
  if (file.size > PROGRAM_IMAGE_MAX_BYTES) {
    return 'Image must be 5 MB or smaller.';
  }

  let dimensions: { width: number; height: number };
  try {
    dimensions = await loadImageDimensions(file);
  } catch {
    return 'The selected file could not be read as an image.';
  }

  if (
    dimensions.width < PROGRAM_IMAGE_MIN_WIDTH ||
    dimensions.height < PROGRAM_IMAGE_MIN_HEIGHT
  ) {
    return `Image must be at least ${PROGRAM_IMAGE_MIN_WIDTH}x${PROGRAM_IMAGE_MIN_HEIGHT} pixels.`;
  }

  return null;
}
