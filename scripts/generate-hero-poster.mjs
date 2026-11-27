/**
 * Generates the temporary hero poster used as the LCP image.
 *
 * This is a branded abstract still, not a fake photograph or a fake video. It
 * exists so the hero has a fast, stable LCP element before approved footage is
 * supplied.
 *
 * TODO(CONTENT): replace public/images/hero/hero-poster.webp with the approved
 * 16:9 still from the final hero video. No code change is required.
 *
 * Run with: npm run prepare:hero
 */
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, '..');
const outputDir = path.join(projectRoot, 'public', 'images', 'hero');
const outputFile = path.join(outputDir, 'hero-poster.webp');

const NAVY = '#07142a';
const NAVY_LIGHT = '#12294b';
const INDIGO = '#5b5fef';
const GOLD = '#fddc01';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="background" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${NAVY}"/>
      <stop offset="60%" stop-color="${NAVY_LIGHT}"/>
      <stop offset="100%" stop-color="${INDIGO}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${GOLD}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${GOLD}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="indigoGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${INDIGO}" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="${INDIGO}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="96" height="96" patternUnits="userSpaceOnUse">
      <path d="M96 0H0V96" fill="none" stroke="#ffffff" stroke-opacity="0.045" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="1920" height="1080" fill="url(#background)"/>
  <rect width="1920" height="1080" fill="url(#grid)"/>
  <circle cx="1560" cy="180" r="620" fill="url(#glow)"/>
  <circle cx="300" cy="960" r="520" fill="url(#indigoGlow)"/>
  <circle cx="1560" cy="180" r="380" fill="none" stroke="#ffffff" stroke-opacity="0.12" stroke-width="2"/>
  <circle cx="1560" cy="180" r="270" fill="none" stroke="#ffffff" stroke-opacity="0.08" stroke-width="2"/>
  <path d="M1200 820c180-140 340-150 540-70" fill="none" stroke="${GOLD}" stroke-opacity="0.35" stroke-width="3" stroke-linecap="round"/>
  <text x="96" y="980" fill="${GOLD}" font-family="Montserrat, Segoe UI, Arial, sans-serif" font-size="26" font-weight="700" letter-spacing="10">RE-DEFINE</text>
</svg>`;

await mkdir(outputDir, { recursive: true });
await sharp(Buffer.from(svg)).resize(1920, 1080).webp({ quality: 84, effort: 5 }).toFile(outputFile);

console.log('Generated temporary hero poster at public/images/hero/hero-poster.webp');
