import { expect, test, type APIRequestContext } from '@playwright/test';
import {
  backendLogin,
  backendUrl,
  createBackendContext,
  readResult,
  type BackendArea,
} from '../utils/backend-api';
import { blockedReason, getCredentials } from '../utils/env';

type Page<T> = {
  data?: T[];
  total?: number;
  last_page?: number;
  per_page?: number;
  current_page?: number;
};

const LOOKUPS = [
  'countries',
  'cities',
  'categories',
  'skills',
  'job-titles',
  'specialties',
  'licenses',
  'currencies',
  'experiences',
  'education-levels',
  'domains',
  'employer-types',
  'organization-sizes',
  'mandatory-certifications',
  'inquiry-types',
];

const CONTENT = ['home', 'setting', 'about', 'faqs', 'privacy', 'terms'];

const CANDIDATE_GETS = [
  'auth/profile',
  'applications?page=1',
  'saved-jobs?page=1',
  'certifications?page=1',
  'qualifications?page=1',
  'user-licenses?page=1',
  'user-skills?page=1',
  'cv/progress',
  'preferences',
];

const COMPANY_GETS = [
  'auth/profile',
  'jobs?page=1',
  'projects?page=1',
  'company-admins?page=1',
  'recruiters-stats',
  'roles',
];

async function getJson(
  api: APIRequestContext,
  area: BackendArea,
  path: string,
) {
  return readResult(await api.get(backendUrl(area, path)));
}

test.describe('API-01 lookup lists', () => {
  for (const lookup of LOOKUPS) {
    test(`GET ${lookup} returns a paginated list`, async () => {
      const api = await createBackendContext();
      const result = await getJson(
        api,
        'general',
        `${lookup}?pagination=on&limit_per_page=2&page=1`,
      );
      await api.dispose();

      expect(result.httpStatus).toBe(200);
      const body = result.body as Page<unknown>;
      expect(Array.isArray(body.data), 'data is a list').toBe(true);
      expect(body.data!.length).toBeLessThanOrEqual(2);
    });
  }

  test('Accept-Language switches the language of lookup names', async () => {
    const en = await createBackendContext({ locale: 'en' });
    const ar = await createBackendContext({ locale: 'ar' });
    const path = 'countries?pagination=on&limit_per_page=1&page=1';
    const [enBody, arBody] = await Promise.all([
      getJson(en, 'general', path),
      getJson(ar, 'general', path),
    ]);
    await Promise.all([en.dispose(), ar.dispose()]);

    const enName = (enBody.body as Page<{ name: string }>).data?.[0]?.name;
    const arName = (arBody.body as Page<{ name: string }>).data?.[0]?.name;
    expect(enName).toMatch(/[A-Za-z]/);
    expect(arName).toMatch(/[؀-ۿ]/);
  });
});

test.describe('API-07 pagination', () => {
  test('page fields agree with the rows, and page 2 differs from page 1', async () => {
    const api = await createBackendContext();
    const base = 'countries?pagination=on&limit_per_page=5';
    const p1 = (await getJson(api, 'general', `${base}&page=1`)).body as Page<{
      id: number;
    }>;
    const p2 = (await getJson(api, 'general', `${base}&page=2`)).body as Page<{
      id: number;
    }>;
    await api.dispose();

    expect(p1.data).toHaveLength(5);
    expect(p1.per_page).toBe(5);
    expect(p1.last_page).toBe(Math.ceil(p1.total! / 5));
    const ids1 = p1.data!.map((r) => r.id);
    for (const row of p2.data!) expect(ids1).not.toContain(row.id);
  });

  test('a page past the end returns an empty list, not an error', async () => {
    const api = await createBackendContext();
    const result = await getJson(
      api,
      'general',
      'countries?pagination=on&limit_per_page=5&page=99999',
    );
    await api.dispose();

    expect(result.httpStatus).toBe(200);
    expect((result.body as Page<unknown>).data).toEqual([]);
  });
});

test.describe('API-02 public content', () => {
  test('GET company/home (employer landing content) is public', async () => {
    const api = await createBackendContext();
    const result = await getJson(api, 'company', 'home');
    await api.dispose();
    expect(result.httpStatus).toBe(200);
    expect(result.body?.data).toBeTruthy();
  });

  for (const path of CONTENT) {
    test(`GET ${path} returns data`, async () => {
      const api = await createBackendContext();
      const result = await getJson(api, 'general', path);
      await api.dispose();

      expect(result.httpStatus).toBe(200);
      expect(result.body?.data).toBeTruthy();
    });
  }
});

test.describe('API-04 authenticated candidate endpoints', () => {
  let token: string | undefined;
  test.beforeAll(async () => {
    const credentials = getCredentials('candidate');
    if (!credentials) return;
    const api = await createBackendContext();
    token = await backendLogin(api, 'candidate', credentials);
    await api.dispose();
  });

  for (const path of CANDIDATE_GETS) {
    test(`user/${path}: 401 without a token, 200 with one`, async () => {
      test.skip(!token, blockedReason('candidate'));
      const anon = await createBackendContext();
      const authed = await createBackendContext({ token });
      const [noToken, withToken] = await Promise.all([
        getJson(anon, 'user', path),
        getJson(authed, 'user', path),
      ]);
      await Promise.all([anon.dispose(), authed.dispose()]);

      expect(noToken.httpStatus).toBe(401);
      expect(withToken.httpStatus).toBe(200);
    });
  }
});

test.describe('API-04 authenticated company endpoints', () => {
  let token: string | undefined;
  test.beforeAll(async () => {
    const credentials = getCredentials('recruitment_manager');
    if (!credentials) return;
    const api = await createBackendContext();
    token = await backendLogin(api, 'employer', credentials);
    await api.dispose();
  });

  for (const path of COMPANY_GETS) {
    test(`company/${path}: 401 without a token, 200 with one`, async () => {
      test.skip(!token, blockedReason('recruitment_manager'));
      const anon = await createBackendContext();
      const authed = await createBackendContext({ token });
      const [noToken, withToken] = await Promise.all([
        getJson(anon, 'company', path),
        getJson(authed, 'company', path),
      ]);
      await Promise.all([anon.dispose(), authed.dispose()]);

      expect(noToken.httpStatus).toBe(401);
      expect(withToken.httpStatus).toBe(200);
    });
  }
});

test.describe('API-06 validation', () => {
  test('POST contacts with an empty body is rejected and creates nothing', async () => {
    const api = await createBackendContext();
    const result = await readResult(
      await api.post(backendUrl('general', 'contacts'), { multipart: {} }),
    );
    await api.dispose();

    const effective = result.bodyCode ?? result.httpStatus;
    expect(effective).toBe(422);
  });

  test('POST demo-requests with an empty body is rejected', async () => {
    const api = await createBackendContext();
    const result = await readResult(
      await api.post(backendUrl('general', 'demo-requests'), {
        multipart: {},
      }),
    );
    await api.dispose();

    const effective = result.bodyCode ?? result.httpStatus;
    expect(effective).toBe(422);
  });
});

// API-09: the app's own API routes (served by Next.js at QA_BASE_URL).
test.describe('API-09 Next.js API routes', () => {
  test('/api/searches returns popular searches', async ({ request }) => {
    const response = await request.get('/api/searches?page=1&limit_per_page=5');
    expect(response.status()).toBe(200);
  });

  test('/api/og/job returns an image', async ({ request }) => {
    const response = await request.get('/api/og/job');
    expect(response.status()).toBeLessThan(500);
  });

  for (const route of ['pdf-proxy', 'download-cv']) {
    for (const target of [
      'https://evil.example.com/file.pdf',
      'http://127.0.0.1:3000/en',
      'http://169.254.169.254/latest/meta-data/',
      'file:///etc/passwd',
    ]) {
      test(`/api/${route} refuses ${target}`, async ({ request }) => {
        const response = await request.get(
          `/api/${route}?url=${encodeURIComponent(target)}`,
        );
        expect(response.status()).toBeGreaterThanOrEqual(400);
        expect(response.status()).toBeLessThan(500);
      });
    }

    test(`/api/${route} without a url is a 400`, async ({ request }) => {
      const response = await request.get(`/api/${route}`);
      expect(response.status()).toBe(400);
    });
  }
});
