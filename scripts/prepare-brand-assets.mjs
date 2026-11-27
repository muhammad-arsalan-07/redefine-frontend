/**
 * Generates the brand image set from the supplied logo.
 *
 * Source: public/images/branding/logo.jpeg (copied from docs/source/logo.jpeg).
 * The supplied artwork is a 1024x1024 JPEG on a white background. This script
 * detects the ink bounds, trims the whitespace, separates the RD monogram from
 * the wordmark, and writes PNG assets used by the navbar, footer and favicons.
 *
 * Run with: npm run prepare:brand
 */
import { copyFile, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, '..');
const brandingDir = path.join(projectRoot, 'public', 'images', 'branding');
const logoSrc = path.join(brandingDir, 'logo.jpeg');
const docsLogo = path.resolve(projectRoot, '..', 'docs', 'source', 'logo.jpeg');

const INK_THRESHOLD = 235;
const EDGE_PADDING = 8;
const GAP_ROWS = 12;

function isInk(data, channels, width, x, y) {
  const index = (y * width + x) * channels;
  return Math.min(data[index], data[index + 1], data[index + 2]) < INK_THRESHOLD;
}

function detectBounds(data, channels, width, height, yStart = 0, yEnd = height - 1) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = yStart; y <= yEnd; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (!isInk(data, channels, width, x, y)) continue;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }

  if (maxX === -1) {
    throw new Error('No ink found in the supplied logo image.');
  }

  return { minX, minY, maxX, maxY };
}

function padBounds(bounds, padding, width, height) {
  const left = Math.max(0, bounds.minX - padding);
  const top = Math.max(0, bounds.minY - padding);
  const right = Math.min(width - 1, bounds.maxX + padding);
  const bottom = Math.min(height - 1, bounds.maxY + padding);

  return {
    left,
    top,
    width: right - left + 1,
    height: bottom - top + 1,
  };
}

function findFirstGap(data, channels, width, bounds) {
  let gap = 0;

  for (let y = bounds.minY; y <= bounds.maxY; y += 1) {
    let rowHasInk = false;
    for (let x = bounds.minX; x <= bounds.maxX; x += 1) {
      if (isInk(data, channels, width, x, y)) {
        rowHasInk = true;
        break;
      }
    }

    if (!rowHasInk) {
      gap += 1;
      if (gap >= GAP_ROWS) {
        return y - gap;
      }
    } else {
      gap = 0;
    }
  }

  throw new Error('Could not separate the logo mark from the wordmark.');
}

async function writeIcon(markBuffer, size, coverage, filename) {
  const innerWidth = Math.max(1, Math.round(size * coverage));
  const resized = await sharp(markBuffer)
    .resize({ width: innerWidth, fit: 'inside' })
    .png()
    .toBuffer();
  const { width = innerWidth, height = innerWidth } = await sharp(resized).metadata();

  await sharp({
    create: {
      width: size,
      height: size,
      channels: 3,
      background: '#ffffff',
    },
  })
    .composite([
      {
        input: resized,
        left: Math.round((size - width) / 2),
        top: Math.round((size - height) / 2),
      },
    ])
    .png({ compressionLevel: 9, palette: true, quality: 90 })
    .toFile(path.join(brandingDir, filename));
}

async function main() {
  await mkdir(brandingDir, { recursive: true });

  try {
    await stat(logoSrc);
  } catch {
    await copyFile(docsLogo, logoSrc);
    console.log(`Copied source logo to ${path.relative(projectRoot, logoSrc)}`);
  }

  const { data, info } = await sharp(logoSrc)
    .rotate()
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const fullBounds = detectBounds(data, info.channels, info.width, info.height);
  const markBottom = findFirstGap(data, info.channels, info.width, fullBounds);
  const markBounds = detectBounds(
    data,
    info.channels,
    info.width,
    info.height,
    fullBounds.minY,
    markBottom,
  );

  const fullBox = padBounds(fullBounds, EDGE_PADDING, info.width, info.height);
  const markBox = padBounds(markBounds, EDGE_PADDING, info.width, info.height);

  const fullLogo = await sharp(logoSrc)
    .rotate()
    .extract(fullBox)
    .flatten({ background: '#ffffff' })
    .png({ compressionLevel: 9, palette: true, quality: 90 })
    .toFile(path.join(brandingDir, 'logo-full.png'));

  const markLogo = await sharp(logoSrc)
    .rotate()
    .extract(markBox)
    .flatten({ background: '#ffffff' })
    .png({ compressionLevel: 9, palette: true, quality: 90 })
    .toFile(path.join(brandingDir, 'logo-mark.png'));

  const markBuffer = await sharp(logoSrc)
    .rotate()
    .extract(markBox)
    .flatten({ background: '#ffffff' })
    .png()
    .toBuffer();

  await writeIcon(markBuffer, 16, 0.94, 'favicon-16x16.png');
  await writeIcon(markBuffer, 32, 0.92, 'favicon-32x32.png');
  await writeIcon(markBuffer, 48, 0.9, 'favicon-48x48.png');
  await writeIcon(markBuffer, 180, 0.82, 'apple-touch-icon.png');

  console.log('Brand assets generated:');
  console.log(`  logo-full.png       ${fullLogo.width}x${fullLogo.height}`);
  console.log(`  logo-mark.png       ${markLogo.width}x${markLogo.height}`);
  console.log('  favicon-16x16.png   16x16');
  console.log('  favicon-32x32.png   32x32');
  console.log('  favicon-48x48.png   48x48');
  console.log('  apple-touch-icon.png 180x180');
}

await main();
