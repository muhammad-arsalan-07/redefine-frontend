import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const PUBLIC_SOURCE_DIRS = ['src/components', 'src/data', 'src/app/(public)'].map((directory) =>
  path.resolve(process.cwd(), directory),
);

function collectSourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const fullPath = path.join(directory, entry);
    if (statSync(fullPath).isDirectory()) {
      // Exclude admin components and admin app folder from the public surface test
      if (entry === 'admin') return [];
      return collectSourceFiles(fullPath);
    }
    return /\.(ts|tsx)$/.test(entry) ? [fullPath] : [];
  });
}

describe('public components, pages and data', () => {
  it('never reference the admin route', () => {
    const offenders = PUBLIC_SOURCE_DIRS.flatMap(collectSourceFiles).filter((file) =>
      readFileSync(file, 'utf8').includes('/admin'),
    );

    expect(offenders).toEqual([]);
  });

  it('does not keep the deprecated business registration alias', () => {
    const configPath = path.resolve(process.cwd(), 'next.config.ts');
    const files = [...PUBLIC_SOURCE_DIRS.flatMap(collectSourceFiles), configPath];
    const offenders = files.filter((file) =>
      readFileSync(file, 'utf8').includes('/register/business'),
    );

    expect(offenders).toEqual([]);
  });
});
