import { expect, test } from '@playwright/test';
import {
  areaForRole,
  backendLogin,
  backendUrl,
  createBackendContext,
  readResult,
} from '../utils/backend-api';
import {
  QA_ROLES,
  blockedReason,
  getAuthRole,
  getCredentials,
  type QaRole,
} from '../utils/env';

const COMPANY_ROLES = QA_ROLES.filter((role) => role !== 'candidate');

// Status each company role must get from the backend (read-only GET endpoints).
// 200 = allowed, 403 = authenticated but not permitted. Verified against the test server.
const EXPECTED: Record<string, Partial<Record<QaRole, number>>> = {
  'company-admins?page=1': {
    recruitment_manager: 200,
    admin: 200,
    recruiter: 403,
    branding_specialist: 403,
    hiring_manager: 403,
  },
  roles: {
    recruitment_manager: 200,
    admin: 200,
    recruiter: 403,
    branding_specialist: 403,
    hiring_manager: 403,
  },
  'jobs?page=1': {
    recruitment_manager: 200,
    recruiter: 200,
    branding_specialist: 403,
    hiring_manager: 403,
  },
  'projects-list?page=1': {
    recruitment_manager: 200,
    recruiter: 200,
    hiring_manager: 200,
    admin: 403,
    branding_specialist: 403,
  },
};

const tokens = new Map<QaRole, string>();

test.beforeAll(async () => {
  const api = await createBackendContext();
  for (const role of QA_ROLES) {
    const credentials = getCredentials(role);
    if (!credentials) continue;
    tokens.set(role, await backendLogin(api, getAuthRole(role), credentials));
  }
  await api.dispose();
});

test.describe('AUTH-11 backend enforces company roles', () => {
  for (const [path, byRole] of Object.entries(EXPECTED)) {
    for (const role of COMPANY_ROLES) {
      const expected = byRole[role];
      if (expected === undefined) continue;

      test(`${role} -> GET company/${path} is ${expected}`, async () => {
        const token = tokens.get(role);
        test.skip(!token, blockedReason(role));

        const api = await createBackendContext({ token });
        const result = await readResult(
          await api.get(backendUrl('company', path)),
        );
        await api.dispose();

        expect(result.httpStatus).toBe(expected);
      });
    }
  }
});

test.describe('AUTH-12 / AUTH-13 tokens are checked', () => {
  test('a candidate token is rejected by the company API', async () => {
    const token = tokens.get('candidate');
    test.skip(!token, blockedReason('candidate'));

    const api = await createBackendContext({ token });
    const result = await readResult(
      await api.get(backendUrl('company', 'company-admins?page=1')),
    );
    await api.dispose();

    expect(result.httpStatus).toBe(401);
  });

  test('a company token is rejected by the candidate API', async () => {
    const token = tokens.get('recruitment_manager');
    test.skip(!token, blockedReason('recruitment_manager'));

    const api = await createBackendContext({ token });
    const result = await readResult(
      await api.get(backendUrl('user', 'auth/profile')),
    );
    await api.dispose();

    expect(result.httpStatus).toBe(401);
  });

  for (const [label, token] of [
    ['a made-up token', 'qa-test-fake-token'],
    ['a malformed JWT', 'abc.def.ghi'],
    ['an empty bearer value', ' '],
  ] as const) {
    for (const role of ['candidate', 'employer'] as const) {
      test(`${label} is rejected by the ${role} profile endpoint`, async () => {
        const api = await createBackendContext({ token });
        const result = await readResult(
          await api.get(backendUrl(areaForRole(role), 'auth/profile')),
        );
        await api.dispose();

        expect(result.httpStatus).toBe(401);
      });
    }
  }
});

// The app reads the status from the body `code` when present, so "effective status"
// is `bodyCode ?? httpStatus`. Both login areas answer validation errors with HTTP 200 + code 422.
const effectiveStatus = (r: { bodyCode?: number; httpStatus: number }) =>
  r.bodyCode ?? r.httpStatus;

async function postLogin(
  role: 'candidate' | 'employer',
  email: string,
  password: string,
) {
  const api = await createBackendContext();
  const result = await readResult(
    await api.post(backendUrl(areaForRole(role), 'auth/login'), {
      multipart: { email, password },
    }),
  );
  await api.dispose();
  return result;
}

test.describe('AUTH-03 backend login rejects bad credentials', () => {
  for (const role of ['candidate', 'employer'] as const) {
    const knownEmail = getCredentials(
      role === 'candidate' ? 'candidate' : 'recruitment_manager',
    )?.email;

    test(`${role}: wrong password gives an error and no token`, async () => {
      test.skip(!knownEmail, 'Blocked: no credentials in .env.test');
      const result = await postLogin(role, knownEmail!, 'Wrong@123456');

      expect(effectiveStatus(result)).toBeGreaterThanOrEqual(400);
      expect(result.body?.token ?? result.body?.access_token).toBeUndefined();
    });

    test(`${role}: empty fields give a validation error (effective status 422)`, async () => {
      const result = await postLogin(role, '', '');

      expect(effectiveStatus(result)).toBe(422);
      expect(result.body?.token ?? result.body?.access_token).toBeUndefined();
    });

    // Known issues, kept as expected failures so the suite stays green and the
    // bug stays visible. Remove `test.fail` when the backend is fixed.
    test(`${role}: validation error uses an HTTP 4xx status`, async () => {
      test.fail(true, 'Backend answers login validation errors with HTTP 200');
      const result = await postLogin(role, '', '');

      expect(result.httpStatus).toBeGreaterThanOrEqual(400);
    });

    test(`${role}: unknown and known emails get the same answer`, async () => {
      test.skip(!knownEmail, 'Blocked: no credentials in .env.test');
      test.fail(
        true,
        'Backend reveals whether an email exists (Email not found vs Invalid credentials)',
      );
      const known = await postLogin(role, knownEmail!, 'Wrong@123456');
      const unknown = await postLogin(
        role,
        'qa-test-nobody-zz@example.com',
        'Wrong@123456',
      );

      expect(unknown.body?.message).toBe(known.body?.message);
      expect(unknown.httpStatus).toBe(known.httpStatus);
    });
  }
});
