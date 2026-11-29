import { asRole, expect, test } from '../../fixtures';
import { uniqueName } from '../../data/test-data';
import {
  backendLogin,
  backendUrl,
  createBackendContext,
  readResult,
  retryOn429,
} from '../../utils/backend-api';
import { getCredentials } from '../../utils/env';
import { createInbox } from '../../utils/temp-mail';

// COMP-10: add, find and delete a qa-test member through the UI.
test.describe.configure({ mode: 'serial' });
// Creates and deletes test data: run once, on desktop only.
test.skip(({ isMobile }) => isMobile, 'Desktop only');

const memberName = uniqueName('member');

// Removes the member through the API if the UI test stopped half way.
test.afterAll(async () => {
  const credentials = getCredentials('recruitment_manager');
  if (!credentials) return;
  const login = await createBackendContext();
  const token = await backendLogin(login, 'employer', credentials);
  await login.dispose();
  const api = await createBackendContext({ token });
  const list = await readResult(
    await retryOn429(() =>
      api.get(
        backendUrl(
          'company',
          `company-admins?pagination=on&page=1&search=${encodeURIComponent(memberName)}`,
        ),
      ),
    ),
  );
  const rows = (list.body?.data ?? []) as { id: number; name: string }[];
  for (const row of Array.isArray(rows) ? rows : []) {
    if (row.name === memberName) {
      await retryOn429(() =>
        api.delete(backendUrl('company', `company-admins/${row.id}`)),
      );
    }
  }
  await api.dispose();
});

test.describe('COMP-10 company users', () => {
  asRole('recruitment_manager');

  test('the add member form flags every required field', async ({ page }) => {
    await page.goto('/en/company/users');
    await page.getByRole('button', { name: 'Add New Member' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Save' }).click();

    await expect(dialog).toContainText('Name is required');
    await expect(dialog).toContainText('Email is required');
    await expect(dialog).toContainText('Phone number is required');
    await expect(dialog).toContainText('Select a role');
  });

  test('a member can be added and then deleted', async ({ page }) => {
    await page.goto('/en/company/users');
    await page.getByRole('button', { name: 'Add New Member' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.locator('input[name=name]').fill(memberName);
    // A deliverable address: the backend answers 500 when the invite email cannot be sent (QA-014).
    const inbox = await createInbox('member');
    await dialog.locator('input[name=email]').fill(inbox.address);
    const phone = `50${String(Math.floor(1_000_000 + Math.random() * 8_999_999))}`;
    await dialog.locator('input[name=phoneNumber]').fill(phone);
    await dialog.locator('button', { hasText: 'Select role' }).click();
    await page.getByRole('option', { name: 'Branding specialist' }).click();
    await dialog.getByRole('button', { name: 'Save' }).click();

    await expect(dialog).toBeHidden({ timeout: 15_000 });
    const row = page
      .locator('main table tbody tr')
      .filter({ hasText: memberName });
    await expect(row).toBeVisible();

    await row.getByRole('button', { name: 'Delete' }).click();
    const confirm = page.getByRole('alertdialog').or(page.getByRole('dialog'));
    await confirm
      .getByRole('button', { name: /delete|confirm|yes/i })
      .last()
      .click();
    await expect(row).toHaveCount(0, { timeout: 15_000 });
  });
});
