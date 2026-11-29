import { expect, test } from '@playwright/test';
import {
  backendUrl,
  createBackendContext,
  readResult,
} from '../utils/backend-api';

// Checks that the API test setup can reach the test backend.
test('GET setting returns the site settings', async () => {
  const api = await createBackendContext();
  const result = await readResult(
    await api.get(backendUrl('general', 'setting')),
  );

  expect(result.httpStatus).toBe(200);
  expect(result.body?.data, 'response has a data object').toBeTruthy();
  await api.dispose();
});

test('GET user profile without a token is rejected', async () => {
  const api = await createBackendContext();
  const result = await readResult(
    await api.get(backendUrl('user', 'auth/profile')),
  );

  expect(result.httpStatus).toBe(401);
  await api.dispose();
});
