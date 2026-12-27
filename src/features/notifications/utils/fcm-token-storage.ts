import type { AuthApiRole } from '@/shared/lib/api-endpoints';

// The last FCM token saved on the backend, so it is sent again only when the
// user, the language or the token changes, and can be removed on logout.
const STORAGE_KEY = 'joocare:fcm-token-registration';

export type FcmTokenRegistration = {
  role: AuthApiRole;
  userId: number;
  locale: string;
  fcmToken: string;
};

const isFcmTokenRegistration = (
  value: unknown,
): value is FcmTokenRegistration => {
  if (typeof value !== 'object' || value === null) return false;
  const { role, userId, locale, fcmToken } = value as Record<string, unknown>;
  return (
    (role === 'candidate' || role === 'employer') &&
    typeof userId === 'number' &&
    typeof locale === 'string' &&
    typeof fcmToken === 'string'
  );
};

export const getFcmTokenRegistration = (): FcmTokenRegistration | null => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isFcmTokenRegistration(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

export const saveFcmTokenRegistration = (
  registration: FcmTokenRegistration,
) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(registration));
  } catch {
    // Storage unavailable (e.g. private mode): the token is sent again next time.
  }
};

export const clearFcmTokenRegistration = () => {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage unavailable: nothing was saved.
  }
};

export const isSameFcmTokenRegistration = (
  a: FcmTokenRegistration | null,
  b: FcmTokenRegistration,
) =>
  a !== null &&
  a.role === b.role &&
  a.userId === b.userId &&
  a.locale === b.locale &&
  a.fcmToken === b.fcmToken;
