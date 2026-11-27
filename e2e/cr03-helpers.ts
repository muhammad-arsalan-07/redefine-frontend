import { expect, type APIRequestContext, type APIResponse, type Page } from '@playwright/test';
import { readRegressionEnv } from './regression.env';

export const E2E_INSTITUTE_PASSWORD = 'E2eRegression!Institute';
export const E2E_CHANGED_PASSWORD = 'E2eChanged!Institute';

let ipCounter = 0;
let programRefsPromise: Promise<ProgramRefs> | undefined;

/** Unique client IPs keep rate-limit assertions isolated across CR-03 specs. */
export function nextIpHeaders(): Record<string, string> {
  ipCounter += 1;
  return {
    'X-Forwarded-For': `10.120.${Math.floor(ipCounter / 250) % 250}.${(ipCounter % 250) + 1}`,
  };
}

export interface ProgramRefs {
  categoryId: string;
  categoryName: string;
  locationId: string;
  locationName: string;
}

export interface ProgramValues {
  title: string;
  categoryName?: string;
  description?: string;
  startDate?: string;
  startTime?: string;
  locationName?: string;
  totalSeats?: number;
  totalDays?: number;
  price?: number;
}

export interface InstituteAccount {
  id: string;
  email: string;
  companyName: string;
  password: string;
}

export function uniqueEmail(label: string): string {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `e2e-${label}-${suffix}@example.invalid`;
}

export function uniqueTitle(label: string): string {
  return `e2e-${label}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function futureDate(daysAhead = 14): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysAhead);
  return date.toISOString().slice(0, 10);
}

export async function parseResponse<T>(response: APIResponse): Promise<T> {
  const body = (await response.json()) as { data?: T; message?: string | string[] };
  if (!response.ok()) {
    const message = Array.isArray(body.message) ? body.message.join(', ') : body.message;
    throw new Error(`${response.status()} ${response.url()}: ${message ?? 'Request failed'}`);
  }
  return body.data as T;
}

async function adminCookie(request: APIRequestContext): Promise<string> {
  return apiLoginAdmin(request);
}

export async function ensureProgramReferences(request: APIRequestContext): Promise<ProgramRefs> {
  if (!programRefsPromise) {
    programRefsPromise = (async () => {
      const cookie = await adminCookie(request);
      const categoryName = `E2E Category ${Date.now()}`;
      const locationName = `E2E Location ${Date.now()}`;
      const category = await parseResponse<{ id: string; name: string }>(
        await request.post('/api/v1/admin/categories', {
          headers: { ...nextIpHeaders(), Cookie: cookie },
          data: { name: categoryName },
        }),
      );
      const location = await parseResponse<{ id: string; name: string }>(
        await request.post('/api/v1/admin/locations', {
          headers: { ...nextIpHeaders(), Cookie: cookie },
          data: { name: locationName },
        }),
      );
      return {
        categoryId: category.id,
        categoryName: category.name,
        locationId: location.id,
        locationName: location.name,
      };
    })().catch((error) => {
      programRefsPromise = undefined;
      throw error;
    });
  }
  return programRefsPromise;
}

export async function apiLoginAdmin(request: APIRequestContext): Promise<string> {
  const { adminEmail, adminPassword } = readRegressionEnv();
  const response = await request.post('/api/v1/auth/login', {
    headers: nextIpHeaders(),
    data: {
      email: adminEmail,
      password: adminPassword,
    },
  });
  const body = (await response.json()) as { data?: unknown; message?: string | string[] };
  if (!response.ok()) {
    throw new Error(`Admin login failed: ${JSON.stringify(body.message ?? body)}`);
  }
  const setCookie = response
    .headersArray()
    .filter((header) => header.name.toLowerCase() === 'set-cookie')
    .map((header) => header.value.split(';')[0])
    .join('; ');
  if (!setCookie) throw new Error('Admin login did not return a session cookie');
  return setCookie;
}

export async function apiLoginInstitute(
  request: APIRequestContext,
  email: string,
  password: string,
): Promise<string> {
  const response = await request.post('/api/v1/institute/auth/login', {
    headers: nextIpHeaders(),
    data: { email, password },
  });
  const body = (await response.json()) as {
    data?: { institute?: { mustChangePassword?: boolean } };
    message?: string | string[];
  };
  if (!response.ok()) {
    throw new Error(`Institute login failed: ${JSON.stringify(body.message ?? body)}`);
  }
  let cookie = response
    .headersArray()
    .filter((header) => header.name.toLowerCase() === 'set-cookie')
    .map((header) => header.value.split(';')[0])
    .join('; ');
  if (!cookie) throw new Error('Institute login did not return a session cookie');

  if (body.data?.institute?.mustChangePassword) {
    const nextPassword =
      password === E2E_INSTITUTE_PASSWORD ? `${E2E_INSTITUTE_PASSWORD}!2` : E2E_INSTITUTE_PASSWORD;
    const change = await request.post('/api/v1/institute/auth/change-password', {
      headers: { ...nextIpHeaders(), Cookie: cookie },
      data: { currentPassword: password, newPassword: nextPassword },
    });
    if (!change.ok()) {
      throw new Error(`Institute password change failed: ${change.status()} ${await change.text()}`);
    }
    const changedCookie = change
      .headersArray()
      .filter((header) => header.name.toLowerCase() === 'set-cookie')
      .map((header) => header.value.split(';')[0])
      .join('; ');
    if (changedCookie) cookie = changedCookie;
  }

  return cookie;
}

export async function createInstituteApplication(
  request: APIRequestContext,
  overrides: Partial<Record<string, unknown>> = {},
): Promise<{ id: string; email: string; companyName: string }> {
  const email = (overrides.email as string | undefined) ?? uniqueEmail('institute');
  const companyName =
    (overrides.companyName as string | undefined) ?? `E2E Institute ${Date.now()}`;
  const payload = {
    companyName,
    contactPersonName: 'E2E Contact Person',
    email,
    phone: '+92 300 1234567',
    industry: 'Technology & Software',
    requirements:
      'E2E regression institute requirements describing leadership training for a mid-sized team.',
    consentAccepted: true,
    password: E2E_INSTITUTE_PASSWORD,
    ...overrides,
  };
  const data = await parseResponse<{ id: string; email: string; companyName: string }>(
    await request.post('/api/v1/institute-applications', {
      headers: nextIpHeaders(),
      data: payload,
    }),
  );
  return { id: data.id, email, companyName };
}

export async function approveInstitute(
  request: APIRequestContext,
  applicationId: string,
): Promise<void> {
  const cookie = await apiLoginAdmin(request);
  await parseResponse(
    await request.patch(`/api/v1/admin/institute-applications/${applicationId}`, {
      headers: { ...nextIpHeaders(), Cookie: cookie },
      data: { status: 'approved' },
    }),
  );
}

export async function issueTemporaryPassword(
  request: APIRequestContext,
  applicationId: string,
): Promise<string> {
  const cookie = await apiLoginAdmin(request);
  const data = await parseResponse<{ temporaryPassword: string }>(
    await request.post(`/api/v1/admin/institute-applications/${applicationId}/temporary-password`, {
      headers: { ...nextIpHeaders(), Cookie: cookie },
      data: {},
    }),
  );
  return data.temporaryPassword;
}

export async function createApprovedInstitute(
  request: APIRequestContext,
  overrides: Partial<Record<string, unknown>> = {},
): Promise<InstituteAccount> {
  const application = await createInstituteApplication(request, overrides);
  await approveInstitute(request, application.id);
  const password = await issueTemporaryPassword(request, application.id);
  return { ...application, password };
}

export function programBody(values: ProgramValues = {} as ProgramValues, refs: ProgramRefs): Record<string, unknown> {
  return {
    title: values.title ?? uniqueTitle('Program'),
    categoryId: refs.categoryId,
    description:
      values.description ??
      'A practical leadership development workshop for managers across corporate teams.',
    startDate: values.startDate ?? futureDate(14),
    startTime: values.startTime ?? '09:30',
    locationId: refs.locationId,
    totalSeats: values.totalSeats ?? 30,
    totalDays: values.totalDays ?? 2,
    price: values.price ?? 15000,
  };
}

export async function createInstituteProgram(
  request: APIRequestContext,
  institute: Pick<InstituteAccount, 'email' | 'password'>,
  values: ProgramValues = {} as ProgramValues,
): Promise<Record<string, unknown>> {
  const refs = await ensureProgramReferences(request);
  const cookie = await apiLoginInstitute(request, institute.email, institute.password);
  return parseResponse<Record<string, unknown>>(
    await request.post('/api/v1/institute/programs', {
      headers: { ...nextIpHeaders(), Cookie: cookie },
      data: programBody(values, refs),
    }),
  );
}

export async function approveInstituteProgram(
  request: APIRequestContext,
  programId: string,
): Promise<void> {
  const cookie = await apiLoginAdmin(request);
  await parseResponse(
    await request.patch(`/api/v1/admin/programs/${programId}/review`, {
      headers: { ...nextIpHeaders(), Cookie: cookie },
      data: { status: 'approved' },
    }),
  );
}

export async function loginAsAdmin(page: Page): Promise<void> {
  const { adminEmail, adminPassword } = readRegressionEnv();
  await page.goto('/admin/login');
  await page.locator('input[name="email"]').fill(adminEmail);
  await page.locator('input[name="password"]').fill(adminPassword);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard Overview' })).toBeVisible();
}

export async function loginAsInstitute(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/institute/login');
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page).toHaveURL(/\/institute(?:\/(?:change-password|programs|account))?$/);
}

export async function fillInstituteRegistration(
  page: Page,
  email: string,
  companyName = 'E2E Flow Institute',
): Promise<void> {
  await page.getByLabel(/Institute name \/ Company name/i).fill(companyName);
  await page.getByLabel(/Contact person/i).fill('E2E Contact Person');
  await page.getByLabel(/Official Email/i).fill(email);
  await page.getByLabel(/Mobile\/WhatsApp/i).fill('+92 300 1234567');
  await page.getByLabel('Industry').selectOption('Technology & Software');
  await page
    .getByLabel(/Your requirements/i)
    .fill('E2E regression institute requirements describing leadership training for a mid-sized team.');
  await page.locator('input[name="password"]').fill(E2E_INSTITUTE_PASSWORD);
  await page.locator('input[name="confirmPassword"]').fill(E2E_INSTITUTE_PASSWORD);
  await page.getByRole('checkbox').check();
}

export async function fillInstituteProgramForm(page: Page, values: ProgramValues): Promise<void> {
  const refs = await ensureProgramReferences(page.request);
  const categoryName = values.categoryName ?? refs.categoryName;
  const locationName = values.locationName ?? refs.locationName;

  // Refs may have been created after the form mounted; reload so options include them.
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByLabel('Category')).toBeVisible();

  await page.getByLabel('Program Name').fill(values.title);
  await page.getByLabel('Category').selectOption({ label: categoryName });
  await page
    .getByLabel('Description')
    .fill(
      values.description ??
        'A practical leadership development workshop for managers across corporate teams.',
    );
  await page.getByLabel('Date').fill(values.startDate ?? futureDate(14));
  await page.getByLabel('Time').fill(values.startTime ?? '09:30');
  await page.getByLabel('Location').selectOption({ label: locationName });
  await page.getByLabel('Total Seats').fill(String(values.totalSeats ?? 30));
  await page.getByLabel('Total Days').fill(String(values.totalDays ?? 2));
  await page.getByLabel('Price (PKR)').fill(String(values.price ?? 15000));
}
