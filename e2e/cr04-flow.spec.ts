import { expect, test, type APIRequestContext } from '@playwright/test';
import sharp from 'sharp';
import {
  E2E_INSTITUTE_PASSWORD,
  apiLoginAdmin,
  apiLoginInstitute,
  futureDate,
  loginAsAdmin,
  loginAsInstitute,
  nextIpHeaders,
  parseResponse,
  uniqueEmail,
  uniqueTitle,
} from './cr03-helpers';

async function makeTestImage(): Promise<Buffer> {
  return sharp({
    create: {
      width: 900,
      height: 600,
      channels: 3,
      background: { r: 60, g: 120, b: 180 },
    },
  })
    .jpeg({ quality: 85 })
    .toBuffer();
}

async function createCategory(request: APIRequestContext, name: string): Promise<Record<string, unknown>> {
  const cookie = await apiLoginAdmin(request);
  return parseResponse<Record<string, unknown>>(
    await request.post('/api/v1/admin/categories', {
      headers: { ...nextIpHeaders(), Cookie: cookie },
      data: { name },
    }),
  );
}

async function createLocation(request: APIRequestContext, name: string): Promise<Record<string, unknown>> {
  const cookie = await apiLoginAdmin(request);
  return parseResponse<Record<string, unknown>>(
    await request.post('/api/v1/admin/locations', {
      headers: { ...nextIpHeaders(), Cookie: cookie },
      data: { name },
    }),
  );
}

async function renameCategory(request: APIRequestContext, id: string, name: string): Promise<void> {
  const cookie = await apiLoginAdmin(request);
  await parseResponse(
    await request.patch(`/api/v1/admin/categories/${id}`, {
      headers: { ...nextIpHeaders(), Cookie: cookie },
      data: { name },
    }),
  );
}

async function deleteCategory(request: APIRequestContext, id: string) {
  const cookie = await apiLoginAdmin(request);
  return request.delete(`/api/v1/admin/categories/${id}`, {
    headers: { ...nextIpHeaders(), Cookie: cookie },
  });
}

async function deleteLocation(request: APIRequestContext, id: string) {
  const cookie = await apiLoginAdmin(request);
  return request.delete(`/api/v1/admin/locations/${id}`, {
    headers: { ...nextIpHeaders(), Cookie: cookie },
  });
}

async function uploadProgramImage(
  request: APIRequestContext,
  programId: string,
  institute: { email: string; password: string },
): Promise<void> {
  const cookie = await apiLoginInstitute(request, institute.email, institute.password);
  const image = await makeTestImage();
  await parseResponse(
    await request.put(`/api/v1/institute/programs/${programId}/image`, {
      headers: { ...nextIpHeaders(), Cookie: cookie },
      multipart: {
        image: {
          name: 'program.jpg',
          mimeType: 'image/jpeg',
          buffer: image,
        },
      },
    }),
  );
}

async function approveProgram(request: APIRequestContext, programId: string): Promise<void> {
  const cookie = await apiLoginAdmin(request);
  await parseResponse(
    await request.patch(`/api/v1/admin/programs/${programId}/review`, {
      headers: { ...nextIpHeaders(), Cookie: cookie },
      data: { status: 'approved' },
    }),
  );
}

async function publishProgram(request: APIRequestContext, programId: string, isPublished: boolean): Promise<void> {
  const cookie = await apiLoginAdmin(request);
  await parseResponse(
    await request.patch(`/api/v1/admin/programs/${programId}/publish`, {
      headers: { ...nextIpHeaders(), Cookie: cookie },
      data: { isPublished },
    }),
  );
}

async function setInstituteActive(request: APIRequestContext, instituteId: string, isActive: boolean): Promise<void> {
  const cookie = await apiLoginAdmin(request);
  await parseResponse(
    await request.patch(`/api/v1/admin/institute-applications/${instituteId}/account`, {
      headers: { ...nextIpHeaders(), Cookie: cookie },
      data: { isActive },
    }),
  );
}

async function createApprovedInstituteAccount(
  request: APIRequestContext,
  label: string,
): Promise<{ id: string; email: string; password: string; companyName: string }> {
  const email = uniqueEmail(label);
  const companyName = `E2E ${label} Institute ${Date.now()}`;
  const app = await parseResponse<Record<string, unknown>>(
    await request.post('/api/v1/institute-applications', {
      headers: nextIpHeaders(),
      data: {
        companyName,
        contactPersonName: 'E2E Contact',
        email,
        phone: '+92 300 1234567',
        industry: 'Technology & Software',
        requirements: 'E2E regression institute requirements describing leadership training for a mid-sized team.',
        consentAccepted: true,
        password: E2E_INSTITUTE_PASSWORD,
      },
    }),
  );
  const cookie = await apiLoginAdmin(request);
  await parseResponse(
    await request.patch(`/api/v1/admin/institute-applications/${String(app.id)}`, {
      headers: { ...nextIpHeaders(), Cookie: cookie },
      data: { status: 'approved' },
    }),
  );
  return { id: String(app.id), email, password: E2E_INSTITUTE_PASSWORD, companyName };
}

test.describe('CR-04 end-to-end flow', () => {
  test('covers catalog, image, reference, visibility and baseline flows', async ({ page, request }) => {
    test.setTimeout(360_000);
    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const categoryName = `e2e-cr04-category-${suffix}`;
    const locationName = `e2e-cr04-location-${suffix}`;
    const renamedCategoryName = `e2e-cr04-renamed-${suffix}`;
    const programTitle = uniqueTitle('CR04 Program');

    // Admin creates category and location
    const category = await createCategory(request, categoryName);
    const location = await createLocation(request, locationName);
    const categoryId = String(category.id);
    const locationId = String(location.id);

    // Approved institute creates a program with an image
    const institute = await createApprovedInstituteAccount(request, `cr04-${suffix}`);
    const instituteCookie = await apiLoginInstitute(request, institute.email, institute.password);
    const program = await parseResponse<Record<string, unknown>>(
      await request.post('/api/v1/institute/programs', {
        headers: { ...nextIpHeaders(), Cookie: instituteCookie },
        data: {
          title: programTitle,
          categoryId,
          description: 'A practical e2e CR-04 leadership program with enough detail for validation.',
          startDate: futureDate(21),
          startTime: '10:00',
          locationId,
          totalSeats: 25,
          totalDays: 3,
          price: 12000,
        },
      }),
    );
    const programId = String(program.id);
    const programSlug = String(program.slug);
    await uploadProgramImage(request, programId, institute);

    // Pending: not public, image not publicly reachable
    const pendingPublic = await request.get(`/api/v1/programs/${programSlug}`, {
      headers: nextIpHeaders(),
    });
    expect(pendingPublic.status()).toBe(404);
    const pendingImage = await request.get(`/api/v1/programs/${programSlug}/image`, {
      headers: nextIpHeaders(),
    });
    expect(pendingImage.status()).toBe(404);

    // Admin approves
    await approveProgram(request, programId);

    // Appears on homepage section and /programs with its image
    await page.goto('/');
    await expect(page.getByText(programTitle).first()).toBeVisible({ timeout: 30_000 });
    await page.goto('/programs');
    await expect(page.getByRole('heading', { level: 1, name: 'Our Programs' })).toBeVisible();
    await expect(page.getByText(programTitle).first()).toBeVisible({ timeout: 30_000 });
    const publicImageRes = await request.get(`/api/v1/programs/${programSlug}/image`, {
      headers: nextIpHeaders(),
    });
    expect(publicImageRes.status()).toBe(200);
    expect(publicImageRes.headers()['content-type']).toContain('image/webp');

    // Filters (name, category, location, combined) find it
    await page.goto(`/programs?q=${encodeURIComponent(programTitle.split(' ')[0] ?? 'CR04')}`);
    await expect(page.getByText(programTitle).first()).toBeVisible({ timeout: 30_000 });
    await page.goto(`/programs?category=${encodeURIComponent(String(category.slug))}`);
    await expect(page.getByText(programTitle).first()).toBeVisible({ timeout: 30_000 });
    await page.goto(`/programs?location=${encodeURIComponent(String(location.slug))}`);
    await expect(page.getByText(programTitle).first()).toBeVisible({ timeout: 30_000 });
    await page.goto(
      `/programs?q=${encodeURIComponent(programTitle.split(' ')[0] ?? 'CR04')}&category=${encodeURIComponent(String(category.slug))}&location=${encodeURIComponent(String(location.slug))}`,
    );
    await expect(page.getByText(programTitle).first()).toBeVisible({ timeout: 30_000 });

    // Admin tries to delete the in-use category and location (409, still present)
    const catDelete = await deleteCategory(request, categoryId);
    expect(catDelete.status()).toBe(409);
    const locDelete = await deleteLocation(request, locationId);
    expect(locDelete.status()).toBe(409);
    const adminCookie = await apiLoginAdmin(request);
    const catList = await parseResponse<Array<Record<string, unknown>>>(
      await request.get('/api/v1/admin/categories', { headers: { ...nextIpHeaders(), Cookie: adminCookie } }),
    );
    expect(catList.some((c) => c.id === categoryId)).toBe(true);
    const locList = await parseResponse<Array<Record<string, unknown>>>(
      await request.get('/api/v1/admin/locations', { headers: { ...nextIpHeaders(), Cookie: adminCookie } }),
    );
    expect(locList.some((l) => l.id === locationId)).toBe(true);

    // Renaming the category updates the public site
    await renameCategory(request, categoryId, renamedCategoryName);
    await page.goto(`/programs/${programSlug}`);
    await expect(page.getByText(renamedCategoryName).first()).toBeVisible({ timeout: 30_000 });

    // Admin unpublishes (hidden, image 404) and republishes
    await publishProgram(request, programId, false);
    await expect(async () => {
      const res = await request.get(`/api/v1/programs/${programSlug}`, { headers: nextIpHeaders() });
      expect(res.status()).toBe(404);
    }).toPass({ timeout: 30_000 });
    const hiddenImage = await request.get(`/api/v1/programs/${programSlug}/image`, { headers: nextIpHeaders() });
    expect(hiddenImage.status()).toBe(404);
    await publishProgram(request, programId, true);
    await expect(async () => {
      const res = await request.get(`/api/v1/programs/${programSlug}`, { headers: nextIpHeaders() });
      expect(res.status()).toBe(200);
    }).toPass({ timeout: 30_000 });

    // Institute cannot submit a nonexistent or free-text category/location
    const badCreate = await request.post('/api/v1/institute/programs', {
      headers: { ...nextIpHeaders(), Cookie: instituteCookie },
      data: {
        title: uniqueTitle('Bad Ref'),
        categoryId: '999999993',
        description: 'A practical e2e CR-04 leadership program with enough detail for validation.',
        startDate: futureDate(21),
        startTime: '10:00',
        locationId: '999999993',
        totalSeats: 25,
        totalDays: 3,
        price: 12000,
      },
    });
    expect([400, 404, 422]).toContain(badCreate.status());
    const freeTextCreate = await request.post('/api/v1/institute/programs', {
      headers: { ...nextIpHeaders(), Cookie: instituteCookie },
      data: {
        title: uniqueTitle('Free Text'),
        category: 'Custom Category',
        description: 'A practical e2e CR-04 leadership program with enough detail for validation.',
        startDate: futureDate(21),
        startTime: '10:00',
        location: 'Somewhere',
        totalSeats: 25,
        totalDays: 3,
        price: 12000,
      },
    });
    expect([400, 422]).toContain(freeTextCreate.status());

    // Suspending the Institute hides its programs
    await setInstituteActive(request, institute.id, false);
    await expect(async () => {
      const res = await request.get(`/api/v1/programs/${programSlug}`, { headers: nextIpHeaders() });
      expect(res.status()).toBe(404);
    }).toPass({ timeout: 30_000 });
    await setInstituteActive(request, institute.id, true);
    await publishProgram(request, programId, true);

    // Admin-created programs appear immediately
    const adminProgramTitle = uniqueTitle('CR04 Admin Program');
    const adminProgram = await parseResponse<Record<string, unknown>>(
      await request.post('/api/v1/admin/programs', {
        headers: { ...nextIpHeaders(), Cookie: adminCookie },
        data: {
          title: adminProgramTitle,
          categoryId,
          description: 'An admin-created e2e CR-04 program that should appear immediately when published.',
          startDate: futureDate(30),
          startTime: '11:00',
          locationId,
          totalSeats: 20,
          totalDays: 1,
          price: 5000,
          isPublished: true,
        },
      }),
    );
    await expect(async () => {
      const res = await request.get(`/api/v1/programs/${String(adminProgram.slug)}`, { headers: nextIpHeaders() });
      expect(res.status()).toBe(200);
    }).toPass({ timeout: 30_000 });

    // Trainer registration, contact form, admin login and institute login still work
    const trainerEmail = uniqueEmail('cr04-trainer');
    await page.goto('/register/trainer');
    await page.getByLabel('Full Name').fill('E2E CR04 Trainer');
    await page.getByLabel('Official Email').fill(trainerEmail);
    await page.getByLabel('Mobile/WhatsApp').fill('+92 300 7654321');
    await page.getByLabel('City/Base Location').fill('Karachi');
    await page.getByLabel('Years of Experience').fill('5');
    await page.getByLabel('Key Skills (comma separated)').fill('Leadership, facilitation');
    await page.getByLabel('Professional Bio').fill('E2E CR-04 trainer bio for regression coverage and smoke validation.');
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: /submit/i }).click();
    await expect(page.getByText(/thank you/i).first()).toBeVisible({ timeout: 30_000 });

    await page.goto('/contact');
    await page.getByLabel('Full name').fill('E2E CR04 Contact');
    await page.getByLabel('E-mail address').fill(uniqueEmail('cr04-contact'));
    await page.getByLabel('Phone number').fill('+92 300 1234567');
    await page.getByLabel('Subject').fill('E2E CR04 contact');
    await page.getByLabel('Message').fill('This is an E2E CR-04 contact form regression message with enough length.');
    await page.locator('input[type="checkbox"]').check();
    await page.getByRole('button', { name: /send/i }).click();
    await expect(page.getByText(/thank you|message has been sent/i).first()).toBeVisible({ timeout: 30_000 });

    await page.goto('/admin/login');
    await loginAsAdmin(page);
    await expect(page.getByRole('heading', { name: 'Dashboard Overview' })).toBeVisible();

    await page.goto('/institute/login');
    await loginAsInstitute(page, institute.email, institute.password);
  });
});
