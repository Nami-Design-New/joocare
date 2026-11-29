import {
  request,
  type APIRequestContext,
  type APIResponse,
} from '@playwright/test';
import { requireEnv, type AuthRole, type Credentials } from './env';

export type BackendArea = 'general' | 'user' | 'company';

export type BackendBody = {
  code?: number;
  message?: string;
  data?: unknown;
  token?: string;
  access_token?: string;
};

export type BackendResult = {
  httpStatus: number;
  /** The app also reads the status from the body's `code`, so tests check both. */
  bodyCode: number | undefined;
  body: BackendBody | null;
};

const AREA_ENV: Record<BackendArea, string> = {
  general: 'QA_API_BASE_URL',
  user: 'QA_API_USER_URL',
  company: 'QA_API_COMPANY_URL',
};

export function areaForRole(role: AuthRole): BackendArea {
  return role === 'candidate' ? 'user' : 'company';
}

/** Joins a backend base URL and a path. Use this instead of `baseURL`, which drops `/api` for paths with a leading slash. */
export function backendUrl(area: BackendArea, pathname: string) {
  const base = requireEnv(AREA_ENV[area]).replace(/\/+$/, '');
  return `${base}/${pathname.replace(/^\/+/, '')}`;
}

export async function createBackendContext(
  options: {
    token?: string;
    locale?: 'en' | 'ar';
  } = {},
): Promise<APIRequestContext> {
  return request.newContext({
    extraHTTPHeaders: {
      Accept: 'application/json',
      'Accept-Language': options.locale ?? 'en',
      'X-Timezone': 'Africa/Cairo',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
  });
}

export async function readResult(
  response: APIResponse,
): Promise<BackendResult> {
  const body = (await response.json().catch(() => null)) as BackendBody | null;
  return {
    httpStatus: response.status(),
    bodyCode: typeof body?.code === 'number' ? body.code : undefined,
    body,
  };
}

/**
 * Runs a request again when the backend answers 429 (60 requests per minute per IP),
 * waiting for the `retry-after` it sends. Up to 3 retries.
 */
export async function retryOn429(
  send: () => Promise<APIResponse>,
): Promise<APIResponse> {
  let response = await send();
  for (let attempt = 0; attempt < 3 && response.status() === 429; attempt++) {
    const wait = Number(response.headers()['retry-after'] ?? '20');
    await new Promise((resolve) =>
      setTimeout(resolve, Math.min(Math.max(wait, 1), 65) * 1000),
    );
    response = await send();
  }
  return response;
}

function extractToken(body: BackendBody | null) {
  const data = body?.data as Record<string, unknown> | undefined;
  const candidates = [
    body?.token,
    body?.access_token,
    data?.token,
    data?.access_token,
  ];
  const token = candidates.find((value) => typeof value === 'string' && value);
  return typeof token === 'string' ? token : null;
}

/** Logs in to the backend directly and returns the Bearer token. Never log the token. */
export async function backendLogin(
  api: APIRequestContext,
  role: AuthRole,
  credentials: Credentials,
) {
  const response = await retryOn429(() =>
    api.post(backendUrl(areaForRole(role), 'auth/login'), {
      multipart: { email: credentials.email, password: credentials.password },
    }),
  );
  const result = await readResult(response);
  const token = extractToken(result.body);
  if (!token) {
    throw new Error(
      `Backend login failed for a ${role} account (HTTP ${result.httpStatus}): ${result.body?.message ?? 'no message'}`,
    );
  }
  return token;
}
