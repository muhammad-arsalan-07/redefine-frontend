import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, '..');
const warningMessages = [];
const missingImageMessages = [];
const scannedFiles = [];

const skipDirs = new Set(['.git', '.next', 'node_modules', 'dist', 'coverage', '.turbo']);
const textExtensions = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.md',
  '.json',
  '.yml',
  '.yaml',
  '.env',
  '.example',
]);

function walk(directory) {
  const entries = readdirSync(directory, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.name.startsWith('.') && !entry.name.startsWith('.env')) {
      if (skipDirs.has(entry.name)) continue;
    }
    if (entry.isDirectory()) {
      if (skipDirs.has(entry.name)) continue;
      walk(path.join(directory, entry.name));
      continue;
    }

    const fullPath = path.join(directory, entry.name);
    scannedFiles.push(fullPath);
  }
}

function relative(filePath) {
  return path.relative(projectRoot, filePath).split(path.sep).join('/');
}

function extractImageRefs(text) {
  return [...text.matchAll(/(?:src|image|url)\s*[:=]\s*['"](\/images\/[^'"\s]+\.[a-z0-9]+)['"]/gi)].map(
    (match) => match[1],
  );
}

walk(projectRoot);

for (const file of scannedFiles) {
  if (!file.startsWith(projectRoot)) continue;

  const extension = path.extname(file).toLowerCase();
  if (!textExtensions.has(extension) && extension !== '') {
    continue;
  }

  try {
    const text = readFileSync(file, 'utf8');
    if (!text) continue;

    if (/TODO\(CONTENT\)/i.test(text)) {
      warningMessages.push(`TODO(CONTENT): ${relative(file)}`);
    }

    if (/\.example\b/i.test(text)) {
      warningMessages.push(`Placeholder domain value: ${relative(file)}`);
    }

    if (/isPlaceholder\s*:\s*true/i.test(text)) {
      warningMessages.push(`Placeholder content: ${relative(file)}`);
    }

    for (const imageRef of extractImageRefs(text)) {
      const publicPath = path.join(projectRoot, 'public', imageRef.replace(/^\//, ''));
      if (!statSync(publicPath, { throwIfNoEntry: false })?.isFile()) {
        missingImageMessages.push(`Missing image: ${imageRef}`);
      }
    }
  } catch {
    // Ignore unreadable or generated files like lock files.
  }
}

const requiredClientAssets = [
  { label: 'Hero video (desktop)', file: 'public/videos/hero.mp4' },
  { label: 'Hero poster', file: 'public/images/hero/hero-poster.webp' },
  { label: '2026 OEP calendar PDF', file: 'public/files/re-define-2026-oep-calendar.pdf' },
];

for (const asset of requiredClientAssets) {
  const fullPath = path.join(projectRoot, asset.file);
  if (!statSync(fullPath, { throwIfNoEntry: false })?.isFile()) {
    warningMessages.push(`Missing client asset: ${asset.label} (${asset.file})`);
  }
}

warningMessages.push(
  'Owner-supplied homepage statistics (9+ Experts / 5+ Cities): confirm with the client before launch (src/data/site-stats.ts)',
);

console.log('Content audit report');
console.log('====================');
if (warningMessages.length > 0) {
  console.log('Warnings:');
  for (const warning of warningMessages) {
    console.log(` - ${warning}`);
  }
} else {
  console.log('Warnings: none');
}

if (missingImageMessages.length > 0) {
  console.log('\nErrors:');
  for (const message of missingImageMessages) {
    console.log(` - ${message}`);
  }
} else {
  console.log('\nErrors: none');
}

if (missingImageMessages.length > 0) {
  process.exitCode = 1;
}
