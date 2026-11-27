import { expect, test, type APIResponse } from '@playwright/test';
import {
  apiLoginAdmin,
  apiLoginInstitute,
  approveInstituteProgram,
  createApprovedInstitute,
  createInstituteApplication,
  createInstituteProgram,
  ensureProgramReferences,
  nextIpHeaders,
  programBody,
  uniqueEmail,
  uniqueTitle,
} from './cr03-helpers';
import { readRegressionEnv } from './regression.env';

const FOREIGN_ORIGIN = 'https://evil.invalid';

async function jsonBody(response: APIResponse): Promise<Record<string, unknown>> {
  return (await response.json()) as Record<string, unknown>;
}

function concatBody(body: Record<string, unknown>): string {
  return JSON.stringify(body);
}

test.describe('CR-03 security', () => {
  test('client route guards cover every protected portal path without cookies', async ({
    request,
  }) => {
    const adminPaths = [
      '/admin',
      '/admin/dashboard',
      '/admin/business',
      '/admin/business/999999993',
      '/admin/categories',
      '/admin/locations',
      '/admin/programs',
      '/admin/programs/999999993',
      '/admin/messages',
      '/admin/trainers',
      '/admin/account',
    ];
    const institutePaths = [
      '/institute',
      '/institute/account',
      '/institute/programs',
      '/institute/programs/999999993',
      '/institute/programs/new',
    ];

    for (const path of adminPaths) {
      const response = await request.get(path, {
        headers: nextIpHeaders(),
        maxRedirects: 0,
      });
      expect(response.status()).toBe(307);
      expect(response.headers()['location']).toMatch(/\/admin\/login$/);
    }

    for (const path of institutePaths) {
      const response = await request.get(path, {
        headers: nextIpHeaders(),
        maxRedirects: 0,
      });
      expect(response.status()).toBe(307);
      expect(response.headers()['location']).toMatch(/\/institute\/login$/);
    }

    for (const path of [
      '/admin/login',
      '/institute/login',
      '/programs',
      '/register/institute',
    ]) {
      const response = await request.get(path, { headers: nextIpHeaders() });
      expect(response.status()).toBe(200);
    }
  });

  test('rejects foreign-origin state changes without changing server state', async ({
    request,
  }) => {
    const pending = await createInstituteApplication(request, {
      email: uniqueEmail('origin'),
      companyName: 'E2E Origin Institute',
    });
    const adminCookie = await apiLoginAdmin(request);

    const blockedApproval = await request.patch(
      `/api/v1/admin/institute-applications/${pending.id}`,
      {
        headers: {
          ...nextIpHeaders(),
          Cookie: adminCookie,
          Origin: FOREIGN_ORIGIN,
        },
        data: { status: 'approved' },
      },
    );
    expect(blockedApproval.status()).toBe(403);
    expect((await jsonBody(blockedApproval)).message).toBe('Origin not allowed');

    const stillPending = await request.get(
      `/api/v1/admin/institute-applications/${pending.id}`,
      { headers: { ...nextIpHeaders(), Cookie: adminCookie } },
    );
    expect(stillPending.status()).toBe(200);
    expect((await jsonBody(stillPending)).data).toMatchObject({ status: 'pending' });

    const allowedApproval = await request.patch(
      `/api/v1/admin/institute-applications/${pending.id}`,
      {
        headers: {
          ...nextIpHeaders(),
          Cookie: adminCookie,
          Origin: readRegressionEnv().frontendUrl,
        },
        data: { status: 'approved' },
      },
    );
    expect(allowedApproval.status()).toBe(200);

    const institute = await createApprovedInstitute(request, {
      email: uniqueEmail('origin-institute'),
      companyName: 'E2E Origin Program Institute',
    });
    const instituteCookie = await apiLoginInstitute(
      request,
      institute.email,
      institute.password,
    );
    const blockedTitle = uniqueTitle('Origin Blocked Program');
    const refs = await ensureProgramReferences(request);

    const blockedProgram = await request.post('/api/v1/institute/programs', {
      headers: {
        ...nextIpHeaders(),
        Cookie: instituteCookie,
        Origin: FOREIGN_ORIGIN,
      },
      data: programBody({ title: blockedTitle }, refs),
    });
    expect(blockedProgram.status()).toBe(403);
    expect((await jsonBody(blockedProgram)).message).toBe('Origin not allowed');

    const programs = await request.get('/api/v1/institute/programs', {
      headers: { ...nextIpHeaders(), Cookie: instituteCookie },
    });
    expect(programs.status()).toBe(200);
    expect(concatBody(await jsonBody(programs))).not.toContain(blockedTitle);
  });

  test('rejects NoSQL operator objects and escapes regex input', async ({
    request,
  }) => {
    const operatorUrls = [
      '/api/v1/programs?search%5B%24ne%5D=null',
      '/api/v1/programs?location%5B%24regex%5D=.*',
      '/api/v1/admin/programs?search%5B%24ne%5D=null',
    ];
    const adminCookie = await apiLoginAdmin(request);

    for (const url of operatorUrls) {
      const response = await request.get(url, {
        headers: {
          ...nextIpHeaders(),
          ...(url.includes('/admin/') ? { Cookie: adminCookie } : {}),
        },
      });

      expect([400, 422]).toContain(response.status());
      expect((await jsonBody(response)).data).toBeUndefined();
    }

    for (const field of ['search', 'location']) {
      const response = await request.get(
        `/api/v1/programs?${field}=${encodeURIComponent('.*')}`,
        { headers: nextIpHeaders() },
      );

      expect([200, 400, 422]).toContain(response.status());
      if (response.status() === 200) {
        expect((await jsonBody(response)).data).toEqual([]);
      }
    }

    const injectedApplication = await request.post(
      '/api/v1/institute-applications',
      {
        headers: nextIpHeaders(),
        data: {
          companyName: { $ne: null },
          contactPersonName: 'E2E NoSQL Contact',
          email: uniqueEmail('nosql'),
          phone: '+92 300 1234567',
          industry: 'Technology & Software',
          requirements:
            'E2E regression institute requirements describing leadership training for a mid-sized team.',
          consentAccepted: true,
          password: 'E2eRegression!Institute',
        },
      },
    );
    expect([400, 422]).toContain(injectedApplication.status());
    expect((await jsonBody(injectedApplication)).data).toBeUndefined();
  });

  test('sanitizes stored program content before public rendering', async ({
    request,
    page,
  }) => {
    const institute = await createApprovedInstitute(request, {
      email: uniqueEmail('xss'),
      companyName: 'E2E XSS Institute',
    });
    const program = await createInstituteProgram(request, institute, {
      title: '<b>E2E XSS</b> <script>alert(1)</script> Program',
      description: `<p>${'Detailed leadership training for managers. '.repeat(8)}</p><img src=x onerror="alert('stored-xss')">`,
    });

    expect(program.title).toBe('E2E XSS Program');
    expect(program.title).not.toContain('<');
    expect(program.title).not.toContain('alert');

    await approveInstituteProgram(request, String(program.id));

    await page.goto(`/programs/${String(program.slug)}`);
    await expect(
      page.getByRole('heading', { level: 1, name: 'E2E XSS Program' }),
    ).toBeVisible();
    expect(await page.locator('[onerror]').count()).toBe(0);

    const html = await page.content();
    expect(html).not.toContain('<script>alert(1)</script>');
    expect(html).not.toContain("onerror=\"alert('stored-xss')\"");
    expect(html).not.toContain('alert(1)');
  });

  test('returns structured errors without stack traces or database internals', async ({
    request,
  }) => {
    const cases: Array<{
      url: string;
      method?: 'get' | 'post';
      cookie?: string;
      body?: Record<string, unknown>;
    }> = [
      {
        url: '/api/v1/admin/programs/not-an-object-id',
        cookie: await apiLoginAdmin(request),
      },
      { url: '/api/v1/programs/no-such-program' },
      {
        url: '/api/v1/institute-applications',
        method: 'post',
        body: { companyName: { $ne: null } },
      },
    ];

    for (const testCase of cases) {
      const headers = {
        ...nextIpHeaders(),
        ...(testCase.cookie ? { Cookie: testCase.cookie } : {}),
      };
      const response =
        testCase.method === 'post'
          ? await request.post(testCase.url, {
              headers,
              data: testCase.body ?? {},
            })
          : await request.get(testCase.url, { headers });
      const body = await jsonBody(response);
      const serialized = concatBody(body);

      expect([400, 404, 422]).toContain(response.status());
      expect(body.success).toBe(false);
      expect(typeof body.statusCode).toBe('number');
      expect(typeof body.error).toBe('string');
      expect(typeof body.message).toBe('string');
      expect(typeof body.path).toBe('string');
      expect(serialized).not.toMatch(
        /stack|PrismaClient|P2002|P2023|node_modules|[A-Z]:\\|\.ts:\d+/i,
      );
    }
  });

  test('sanitizes stored category and location names before rendering', async ({ request, page }) => {
    const cookie = await apiLoginAdmin(request);
    const xssName = '<b>E2E XSS</b> <script>alert(1)</script> Name';
    const catRes = await request.post('/api/v1/admin/categories', {
      headers: { ...nextIpHeaders(), Cookie: cookie },
      data: { name: xssName },
    });
    expect(catRes.status()).toBe(201);
    const cat = (await catRes.json()).data as { id: string; name: string; slug: string };
    expect(cat.name).not.toContain('<');
    expect(cat.name).not.toContain('script');

    const locRes = await request.post('/api/v1/admin/locations', {
      headers: { ...nextIpHeaders(), Cookie: cookie },
      data: { name: xssName },
    });
    expect(locRes.status()).toBe(201);
    const loc = (await locRes.json()).data as { id: string; name: string; slug: string };
    expect(loc.name).not.toContain('<');
    expect(loc.name).not.toContain('script');

    const { adminEmail, adminPassword } = readRegressionEnv();
    await page.goto('/admin/login');
    await page.locator('input[name="email"]').fill(adminEmail);
    await page.locator('input[name="password"]').fill(adminPassword);
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL(/\/admin(?!\/login)/, { timeout: 15_000 });
    await page.goto('/admin/categories');
    await expect(page.getByText(cat.name).first()).toBeVisible({ timeout: 30_000 });
    expect(await page.locator('script:has-text("alert(1)")').count()).toBe(0);
  });
});
