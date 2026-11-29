import type { APIRequestContext } from '@playwright/test';
import { getAuthRole, type Credentials, type QaRole } from './env';

export type AppSession = {
  authRole?: string;
  companyRole?: string;
  accessToken?: string;
  user?: { id?: number };
};

const PROVIDER = {
  candidate: 'candidate-credentials',
  employer: 'employer-credentials',
} as const;

/**
 * Signs in through the app's NextAuth credentials endpoint, the same call the login form makes.
 * Use a page's `request` so the session cookie lands in that browser context.
 */
export async function signInToApp(
  api: APIRequestContext,
  role: QaRole,
  credentials: Credentials,
  locale: 'en' | 'ar' = 'en',
): Promise<AppSession> {
  const csrfResponse = await api.get('/api/auth/csrf');
  if (!csrfResponse.ok()) {
    throw new Error(
      `Could not get a CSRF token (HTTP ${csrfResponse.status()})`,
    );
  }
  const { csrfToken } = (await csrfResponse.json()) as { csrfToken: string };

  const response = await api.post(
    `/api/auth/callback/${PROVIDER[getAuthRole(role)]}`,
    {
      form: {
        csrfToken,
        email: credentials.email,
        password: credentials.password,
        locale,
        json: 'true',
        callbackUrl: `/${locale}`,
      },
    },
  );
  const { url } = (await response.json().catch(() => ({}))) as { url?: string };
  if (!response.ok() || !url || url.includes('error=')) {
    throw new Error(
      `App sign-in failed for the ${role} account (HTTP ${response.status()})`,
    );
  }

  return getAppSession(api);
}

export async function getAppSession(
  api: APIRequestContext,
): Promise<AppSession> {
  const response = await api.get('/api/auth/session');
  return ((await response.json().catch(() => ({}))) as AppSession) ?? {};
}
