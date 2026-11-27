#!/usr/bin/env node

const target = process.argv[2];

if (!target) {
  console.error('Usage: node scripts/smoke-test.mjs <BASE_URL>');
  process.exit(1);
}

const baseUrl = target.replace(/\/+$/, '');
const staticChecks = [
  { name: 'home', url: `${baseUrl}/`, expectedStatus: 200 },
  { name: 'about', url: `${baseUrl}/about`, expectedStatus: 200 },
  { name: 'programs', url: `${baseUrl}/programs`, expectedStatus: 200 },
  { name: 'contact', url: `${baseUrl}/contact`, expectedStatus: 200 },
  { name: 'robots', url: `${baseUrl}/robots.txt`, expectedStatus: 200 },
  { name: 'sitemap', url: `${baseUrl}/sitemap.xml`, expectedStatus: 200 },
  { name: 'health', url: `${baseUrl}/api/v1/health`, expectedStatus: 200 },
  { name: 'admin login', url: `${baseUrl}/admin/login`, expectedStatus: 200 },
];

const results = [];

async function fetchText(url) {
  const response = await fetch(url, { redirect: 'manual' });
  const text = await response.text();
  return { response, text };
}

for (const check of staticChecks) {
  try {
    const { response } = await fetchText(check.url);
    if (response.status !== check.expectedStatus) {
      throw new Error(`Expected ${check.expectedStatus} from ${check.url}, got ${response.status}`);
    }
    results.push({ name: check.name, ok: true });
  } catch (error) {
    results.push({ name: check.name, ok: false, error: error instanceof Error ? error.message : String(error) });
  }
}

const adminStatsResponse = await fetchText(`${baseUrl}/api/v1/admin/dashboard/stats`);
if (adminStatsResponse.response.status !== 401) {
  results.push({ name: 'admin stats unauthorized', ok: false, error: `Expected 401, got ${adminStatsResponse.response.status}` });
} else {
  results.push({ name: 'admin stats unauthorized', ok: true });
}

const robotsResponse = await fetchText(`${baseUrl}/robots.txt`);
const robotsText = robotsResponse.text ?? '';
if (robotsText.toLowerCase().includes('/admin')) {
  results.push({ name: 'robots exclude admin', ok: false, error: 'robots.txt mentions /admin' });
} else {
  results.push({ name: 'robots exclude admin', ok: true });
}

const loginResponse = await fetchText(`${baseUrl}/admin/login`);
const loginHeaders = loginResponse.response.headers;
const noindex = (loginHeaders.get('x-robots-tag') ?? loginHeaders.get('X-Robots-Tag') ?? '').toString();
if (!/noindex/i.test(noindex)) {
  results.push({ name: 'admin login noindex', ok: false, error: `Missing X-Robots-Tag noindex; actual: ${noindex || '(missing)'}` });
} else {
  results.push({ name: 'admin login noindex', ok: true });
}

const failed = results.filter((result) => !result.ok);
if (failed.length > 0) {
  console.error('Smoke test failed:');
  for (const failure of failed) {
    console.error(`- ${failure.name}: ${failure.error ?? 'failed'}`);
  }
  process.exit(1);
}

console.log('Smoke test passed.');
for (const result of results) {
  console.log(`- ${result.name}: ok`);
}
