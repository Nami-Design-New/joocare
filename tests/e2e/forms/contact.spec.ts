import { expect, test } from '../../fixtures';

test.use({ storageState: { cookies: [], origins: [] } });

// PUB-05: validation only. A real send was checked by hand once (it creates a record).
test('PUB-05 contact form shows an error for every required field', async ({
  page,
}) => {
  await page.goto('/en/contact');
  const form = page.locator('main form');
  await form.getByRole('button', { name: 'Send' }).click();

  await expect(form).toContainText('Name is required');
  await expect(form).toContainText('Email is invalid');
  await expect(form).toContainText('Inquiry type is required');
  await expect(form).toContainText('Message must be at least 10 characters');
});

test('PUB-05 contact form blocks an invalid email and a short message', async ({
  page,
}) => {
  const posts: string[] = [];
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().includes('contact'))
      posts.push(r.url());
  });
  await page.goto('/en/contact');
  const form = page.locator('main form');
  await form.locator('input[name=name]').fill('qa-test-contact');
  await form.locator('input[name=email]').fill('not-an-email');
  await form.locator('textarea[name=message]').fill('short');
  await form.getByRole('button', { name: 'Send' }).click();

  // The browser's own email check stops the submit before the form code runs.
  expect(
    await form
      .locator('input[name=email]')
      .evaluate((el) => (el as HTMLInputElement).validity.valid),
  ).toBe(false);

  await form.locator('input[name=email]').fill('qa-test-contact@example.com');
  await form.getByRole('button', { name: 'Send' }).click();
  await expect(form).toContainText('Message must be at least 10 characters');
  expect(posts).toEqual([]);
});
