import { expect, test, type Page } from '@playwright/test';
import {
  approveInstituteProgram,
  createApprovedInstitute,
  createInstituteProgram,
} from './cr03-helpers';
import { readRegressionEnv } from './regression.env';

/**
 * CR-03 automated regression suite.
 *
 * Covers the flows listed in `docs/REGRESSION_CHECKLIST.md`. Every record this
 * suite creates uses an `e2e-` e-mail prefix; the backend regression stack owns
 * and drops the disposable database when it stops.
 */
const { adminEmail: ADMIN_EMAIL, adminPassword: ADMIN_PASSWORD } = readRegressionEnv();
const TRAINER_NAME = 'E2E Regression Trainer';
const TRAINER_BIO =
  'E2E regression trainer biography covering leadership facilitation, change management and team development.';
const INSTITUTE_REQUIREMENTS =
  'E2E regression institute requirements describing leadership training for a mid-sized team.';
const INSTITUTE_PASSWORD = 'E2eRegression!Institute';

function uniqueEmail(label: string): string {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `e2e-${label}-${suffix}@example.com`;
}

async function loginAsAdmin(page: Page): Promise<void> {
  await page.goto('/admin/login');
  await page.getByLabel('Email Address').fill(ADMIN_EMAIL);
  // The password input also has a "Show password" toggle, so target the field
  // by name instead of the shared "Password" label text.
  await page.locator('input[name="password"]').fill(ADMIN_PASSWORD);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page.getByRole('heading', { name: 'Dashboard Overview' })).toBeVisible();
}

async function fillTrainerForm(page: Page, email: string): Promise<void> {
  await page.getByLabel('Full Name').fill(TRAINER_NAME);
  await page.getByLabel('Official Email').fill(email);
  await page.getByLabel('Mobile/WhatsApp').fill('+92 300 1234567');
  await page.getByLabel('City/Base Location').fill('Karachi');
  await page.getByLabel('Professional Bio').fill(TRAINER_BIO);
  await page.getByLabel(/I consent to RE-DEFINE storing/).check();
}

async function fillInstituteForm(
  page: Page,
  email: string,
  companyName: string,
): Promise<void> {
  await page.getByLabel('Institute name / Company name').fill(companyName);
  await page.getByLabel('Contact person').fill('E2E Regression Contact');
  await page.getByLabel('Official Email').fill(email);
  await page.getByLabel('Mobile/WhatsApp (phone number)').fill('+92 300 1234567');
  // The required asterisk is part of the visible label, so target these by
  // name like the admin password field instead of matching the label exactly.
  await page.locator('input[name="password"]').fill(INSTITUTE_PASSWORD);
  await page.locator('input[name="confirmPassword"]').fill(INSTITUTE_PASSWORD);
  await page.getByLabel('Industry').selectOption('Technology & Software');
  await page.getByLabel('Your requirements').fill(INSTITUTE_REQUIREMENTS);
  await page.getByLabel(/I consent to RE-DEFINE storing/).check();
}

test.describe('public pages', () => {
  test('home page keeps its current sections', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/RE-DEFINE/i);
    await expect(
      page.getByRole('heading', { level: 1, name: /Performance Through Reinvention/i }),
    ).toBeVisible();

    const hero = page.locator('section[aria-labelledby="hero-heading"]');
    await expect(hero.getByRole('link', { name: 'Explore Programs' })).toBeVisible();
    await expect(hero.getByRole('link', { name: 'Get in Touch' })).toBeVisible();

    await expect(page.locator('section[aria-label="RE-DEFINE at a glance"]')).toBeVisible();
    await expect(page.locator('#calendar-heading')).toBeVisible();

    // The section loads client-side. Wait for either valid state before
    // branching so a slow request is not mistaken for an empty catalogue.
    const programsHeading = page.getByRole('heading', { name: 'Explore our programs' });
    const emptyPrograms = page.getByText('No programs available yet.');
    await expect(programsHeading.or(emptyPrograms)).toBeVisible();

    if (await programsHeading.isVisible()) {
      await expect(page.getByText(/Showing \d+ of \d+ programs/)).toBeVisible();
      await expect(page.locator('#programs')).toBeVisible();
    } else {
      await expect(emptyPrograms).toBeVisible();
    }
  });

  test('main public pages render', async ({ page }) => {
    const pages = [
      {
        path: '/about',
        heading: /Bridging the Gap Between Digital Transformation and Human Capability/,
      },
      { path: '/programs', heading: 'Explore Our Programs' },
      { path: '/contact', heading: 'Contact RE-DEFINE' },
      { path: '/register/trainer', heading: 'Join RE-DEFINE' },
      { path: '/register/institute', heading: 'Register as Institute' },
    ];

    for (const entry of pages) {
      await page.goto(entry.path);
      await expect(page.getByRole('heading', { name: entry.heading })).toBeVisible();
    }
  });

  test('registration routes preselect the requested type', async ({ page }) => {
    await page.goto('/register/trainer');
    await expect(page.getByRole('radio', { name: 'Register as Trainer' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    await expect(page.getByRole('radio', { name: 'Register as Institute' })).toHaveAttribute(
      'aria-checked',
      'false',
    );

    await page.goto('/register/institute');
    await expect(page.getByRole('radio', { name: 'Register as Institute' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    await expect(page.getByLabel('Institute name / Company name')).toBeVisible();
    await expect(page.locator('input[name="confirmPassword"]')).toBeVisible();
  });

  test('deprecated business registration alias is no longer served', async ({ request }) => {
    const response = await request.get('/register/business', { maxRedirects: 0 });

    expect(response.status()).toBe(404);
    expect(response.headers()['location']).toBeUndefined();
  });

  test('public pages never link to /admin and admin routes are noindex', async ({ page, request }) => {
    for (const path of ['/', '/about', '/programs', '/contact', '/register/trainer', '/register/institute']) {
      await page.goto(path);
      await expect(page.locator('a[href^="/admin"]')).toHaveCount(0);
    }

    const loginResponse = await request.get('/admin/login');
    expect(loginResponse.ok()).toBe(true);
    expect(loginResponse.headers()['x-robots-tag']).toBe('noindex, nofollow');
  });

  test('programs list supports search, category filter and program detail', async ({ page, request }) => {
    const institute = await createApprovedInstitute(request, {
      email: uniqueEmail('proglist'),
      companyName: `E2E Programs ${Date.now()}`,
    });
    const title = `E2E Leadership Program ${Date.now()}`;
    const program = await createInstituteProgram(request, institute, {
      title,
      description: 'A practical leadership development workshop for managers across corporate teams. '.repeat(3),
    });
    await approveInstituteProgram(request, String(program.id));
    const category = program.category as { name: string; slug?: string };

    await page.goto('/programs');
    await expect(page.getByRole('heading', { level: 1, name: 'Explore Our Programs' })).toBeVisible();
    await expect(page.getByText(/Showing \d+ of \d+ programs/)).toBeVisible();

    await page.getByLabel('Program name').fill('leadership');
    await expect(page).toHaveURL(/[?&]q=leadership/);

    await page.getByLabel('Category').selectOption({ label: category.name });
    await expect(page).toHaveURL(/[?&]category=[^&]+/);
    const selectedSlug = new URL(page.url()).searchParams.get('category');
    if (category.slug) expect(selectedSlug).toBe(category.slug);
    await expect(page.getByText(/Showing \d+ of \d+ programs/)).toBeVisible();

    await page.getByRole('button', { name: 'Clear filters' }).first().click();
    await expect(page).toHaveURL(/\/programs$/);

    await page.getByRole('link', { name: title }).click();
    await expect(page).toHaveURL(new RegExp(`/programs/${String(program.slug)}$`));
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  });
});

test.describe('public forms', () => {
  test('trainer registration shows validation errors for an empty form', async ({ page }) => {
    await page.goto('/register/trainer');
    await page.getByRole('button', { name: 'Submit Registration' }).click();

    await expect(page.getByText('Please enter your full name.')).toBeVisible();
    await expect(page.getByText('Please enter a valid e-mail address.')).toBeVisible();
    await expect(
      page.getByText('Please enter a valid phone number, for example +92 300 0000000.'),
    ).toBeVisible();
    await expect(page.getByText('Please enter your city or base location.')).toBeVisible();
    await expect(page.getByText('Please write at least 30 characters.')).toBeVisible();
    await expect(page.getByText('Please accept the consent checkbox to continue.')).toBeVisible();
  });

  test('trainer registration succeeds and a duplicate e-mail is rejected', async ({ page }) => {
    const email = uniqueEmail('trainer');

    await page.goto('/register/trainer');
    await fillTrainerForm(page, email);
    await page.getByRole('button', { name: 'Submit Registration' }).click();
    await expect(
      page.getByRole('heading', { name: 'Thank you! The RE-DEFINE team will contact you.' }),
    ).toBeVisible();

    await page.goto('/register/trainer');
    await fillTrainerForm(page, email);
    await page.getByRole('button', { name: 'Submit Registration' }).click();
    await expect(
      page.getByText("We've already received an application from this email. Our team will be in touch."),
    ).toBeVisible();
  });

  test('institute registration succeeds and a duplicate company is rejected', async ({ page }) => {
    const email = uniqueEmail('institute');
    const companyName = `E2E Regression Institute ${Date.now()}`;

    await page.goto('/register/institute');
    await fillInstituteForm(page, email, companyName);
    await page.getByRole('button', { name: 'Submit Registration' }).click();
    await expect(
      page.getByRole('heading', { name: 'Thank you! The RE-DEFINE team will contact you.' }),
    ).toBeVisible();
    await expect(page.getByText(/account created/i)).toHaveCount(0);

    await page.goto('/register/institute');
    await fillInstituteForm(page, email, companyName);
    await page.getByRole('button', { name: 'Submit Registration' }).click();
    await expect(
      page.getByText(
        'We already have a registration for this company. Use the Contact page to share additional details.',
      ),
    ).toBeVisible();
  });

  test('contact form submission succeeds', async ({ page }) => {
    await page.goto('/contact');

    await page.getByLabel('Full name').fill('E2E Regression Contact');
    await page.getByLabel('E-mail address').fill(uniqueEmail('contact'));
    // KNOWN DEFECT (pre-existing, out of scope for CR-03): the browser allows an
    // empty optional phone number, but the backend `@IsOptional()` does not skip
    // an empty string, so the request is rejected with a phone validation error.
    // Filling the field keeps this regression run on the supported happy path.
    await page.getByLabel('Phone number').fill('+92 300 1234567');
    await page.getByLabel('Subject').fill('E2E regression enquiry');
    await page
      .getByLabel('Message')
      .fill('This message verifies the public contact form during the CR-03 regression run.');
    await page.getByLabel(/I consent to RE-DEFINE storing/).check();
    await page.getByRole('button', { name: 'Send message' }).click();

    await expect(
      page.getByRole('heading', { name: 'Thank you! The RE-DEFINE team will contact you.' }),
    ).toBeVisible();
  });
});

test.describe('admin flows', () => {
  test('admin can log in and log out', async ({ page }) => {
    await loginAsAdmin(page);

    await page.getByRole('button', { name: 'Log out' }).click();
    await expect(page).toHaveURL(/\/admin\/login$/);

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByRole('heading', { level: 1, name: /RE-DEFINE Admin/i })).toBeVisible();
  });

  test('admin can review a trainer application and update status and notes', async ({ page, request }) => {
    const email = uniqueEmail('trainer-admin');
    const createResponse = await request.post('/api/v1/trainer-applications', {
      data: {
        registrationType: 'individual',
        fullName: TRAINER_NAME,
        email,
        phone: '+92 300 1234567',
        city: 'Karachi',
        introduction: TRAINER_BIO,
        consentAccepted: true,
      },
    });
    expect(createResponse.status()).toBe(201);

    await loginAsAdmin(page);
    await page.goto(`/admin/trainers?search=${encodeURIComponent(email)}`);
    await expect(page.getByRole('link', { name: TRAINER_NAME })).toBeVisible();
    await page.getByRole('link', { name: TRAINER_NAME }).click();

    await expect(page.getByRole('heading', { level: 1, name: TRAINER_NAME })).toBeVisible();
    await expect(page.getByRole('definition').filter({ hasText: email })).toBeVisible();

    await page.getByLabel('Application status').selectOption('contacted');
    await expect(page.getByText('Application updated successfully.')).toBeVisible();

    await page.getByLabel('Admin notes').fill('E2E regression note for the trainer application.');
    await page.getByRole('button', { name: 'Save notes' }).click();
    await expect(page.getByText('Application updated successfully.')).toBeVisible();

    await page.reload();
    await expect(page.getByLabel('Application status')).toHaveValue('contacted');
    await expect(page.getByLabel('Admin notes')).toHaveValue(
      'E2E regression note for the trainer application.',
    );
  });

  test('admin can review an institute application and update status and notes', async ({ page, request }) => {
    const email = uniqueEmail('institute-admin');
    const companyName = `E2E Regression Institute ${Date.now()}`;
    const createResponse = await request.post('/api/v1/institute-applications', {
      data: {
        companyName,
        contactPersonName: 'E2E Regression Contact',
        email,
        phone: '+92 300 1234567',
        industry: 'Technology & Software',
        requirements: INSTITUTE_REQUIREMENTS,
        consentAccepted: true,
        password: INSTITUTE_PASSWORD,
      },
    });
    expect(createResponse.status()).toBe(201);

    await loginAsAdmin(page);
    await page.goto(`/admin/business?search=${encodeURIComponent(email)}`);
    await expect(page.getByRole('link', { name: companyName })).toBeVisible();
    await page.getByRole('link', { name: companyName }).click();

    await expect(page.getByRole('heading', { level: 1, name: companyName })).toBeVisible();
    await expect(page.getByRole('definition').filter({ hasText: email })).toBeVisible();

    await page.getByLabel('Application status').selectOption('approved');
    await expect(page.getByText('Application updated successfully.')).toBeVisible();

    await page
      .getByLabel('Admin notes')
      .fill('E2E regression note for the institute application.');
    await page.getByRole('button', { name: 'Save notes' }).click();
    await expect(page.getByText('Application updated successfully.')).toBeVisible();

    await page.reload();
    await expect(page.getByLabel('Application status')).toHaveValue('approved');
    await expect(page.getByLabel('Admin notes')).toHaveValue(
      'E2E regression note for the institute application.',
    );
  });
});
