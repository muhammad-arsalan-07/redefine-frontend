import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ABOUT_DATA = path.resolve(process.cwd(), 'src/data/about.ts');
const ABOUT_EXPERTISE = path.resolve(process.cwd(), 'src/data/expertise.ts');
const ABOUT_PAGE = path.resolve(process.cwd(), 'src/app/(public)/about/page.tsx');

function readAboutContent(): string {
  return [ABOUT_DATA, ABOUT_EXPERTISE, ABOUT_PAGE]
    .map((file) => readFileSync(file, 'utf8'))
    .join('\n');
}

describe('about page content', () => {
  it('contains the required DOCX facts', () => {
    const content = readAboutContent();

    expect(content).toContain('Mehnaz Majeed');
    expect(content).toContain('Karachi');
    expect(content).toContain('over six years');
    expect(content).toContain('Reckitt');
    expect(content).toContain('SAP');
    expect(content).toContain('PSTD');
    expect(content).toContain('Outstanding Performance Certificate');
    expect(content).toContain('Organizational Change Management (OCM)');
    expect(content).toContain('Corporate Training & Capability Building');
    expect(content).toContain('L&D Project Management');
    expect(content).toContain('People Engagement & Culture');
  });

  it('contains no four-digit years or invented numeric claims', () => {
    const content = readAboutContent();

    expect(content).not.toMatch(/\d{4}/);
  });
});
