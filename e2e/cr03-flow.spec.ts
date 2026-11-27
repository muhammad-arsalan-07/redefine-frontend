import { expect, test } from '@playwright/test';
import {
  E2E_CHANGED_PASSWORD,
  fillInstituteProgramForm,
  fillInstituteRegistration,
  loginAsAdmin,
  loginAsInstitute,
  uniqueEmail,
  uniqueTitle,
} from './cr03-helpers';

/**
 * End-to-end CR-03 lifecycle across the real frontend, backend and disposable
 * database. Every record is prefixed with `e2e-` for global teardown cleanup.
 */
test.describe('CR-03 end-to-end flow', () => {
  test('moves an institute program from registration to the public catalogue', async ({
    page,
  }) => {
    const email = uniqueEmail('flow');
    const companyName = `E2E Flow Institute ${Date.now()}`;
    const programTitle = uniqueTitle('Flow Program');

    await page.context().setExtraHTTPHeaders({ 'X-Forwarded-For': '10.121.0.1' });

    await page.goto('/register/institute');
    await fillInstituteRegistration(page, email, companyName);
    await page.getByRole('button', { name: 'Submit Registration' }).click();
    await expect(
      page.getByRole('heading', { name: 'Thank you! The RE-DEFINE team will contact you.' }),
    ).toBeVisible();
    await expect(page.getByText(/account created/i)).toHaveCount(0);

    await loginAsAdmin(page);
    await page.goto(`/admin/business?search=${encodeURIComponent(email)}`);
    await page.getByRole('link', { name: companyName }).click();
    await expect(page.getByRole('heading', { level: 1, name: companyName })).toBeVisible();
    await page.getByLabel('Application status').selectOption('approved');
    await expect(page.getByText('Application updated successfully.')).toBeVisible();

    await page.getByRole('button', { name: 'Generate temporary password' }).click();
    await page.getByRole('button', { name: 'Generate', exact: true }).click();
    const temporaryPassword = await page
      .locator('section[aria-label="Temporary password"] code')
      .innerText();
    expect(temporaryPassword.trim().length).toBeGreaterThan(0);

    await page.getByRole('button', { name: 'Log out' }).click();
    await expect(page).toHaveURL(/\/admin\/login$/);

    await loginAsInstitute(page, email, temporaryPassword.trim());
    await expect(page.getByText('You must change your password before continuing.')).toBeVisible();
    await page
      .locator('input[name="currentPassword"]')
      .fill(temporaryPassword.trim());
    await page.locator('input[name="newPassword"]').fill(E2E_CHANGED_PASSWORD);
    await page
      .locator('input[name="confirmPassword"]')
      .fill(E2E_CHANGED_PASSWORD);
    await page.getByRole('button', { name: 'Update Password' }).click();
    await expect(
      page.getByText('Password changed successfully. Your session has been updated.'),
    ).toBeVisible();

    await page.goto('/institute/programs/new');
    await fillInstituteProgramForm(page, { title: programTitle });
    await page.getByRole('button', { name: 'Create Program' }).click();
    await expect(page).toHaveURL(/\/institute\/programs$/);
    await expect(page.getByRole('link', { name: programTitle })).toBeVisible();

    await loginAsAdmin(page);
    await page.goto(`/admin/programs?search=${encodeURIComponent(programTitle)}`);
    await page.getByRole('link', { name: programTitle }).click();
    await expect(page.getByRole('heading', { level: 1, name: programTitle })).toBeVisible();
    await page.getByLabel('Review note (optional)').fill('E2E flow approval note.');
    await page.getByRole('button', { name: 'Approve' }).click();
    await expect(page.locator('span').filter({ hasText: /^Approved$/ })).toBeVisible();
    await expect(page.locator('span').filter({ hasText: /^Published$/ })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Review note (optional)' })).toHaveValue(
      'E2E flow approval note.',
    );
    await expect(page.getByRole('button', { name: 'Approve' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Reject' })).toBeDisabled();

    await page.goto('/programs');
    await page.getByLabel('Program name').fill(programTitle);
    // The search box debounces and replaces the URL before rendering results.
    // Wait for that soft navigation to settle so the next click is not dropped.
    await expect(page).toHaveURL(/\?q=/);
    await expect(page.getByRole('link', { name: programTitle })).toBeVisible();
    await page.getByRole('link', { name: programTitle }).click();
    await expect(page).toHaveURL(/\/programs\/e2e-flow-program-/);
    await expect(page.getByRole('heading', { level: 1, name: programTitle })).toBeVisible();
    await expect(
      page
        .getByText(
          'A practical leadership development workshop for managers across corporate teams.',
        )
        .first(),
    ).toBeVisible();
  });
});
