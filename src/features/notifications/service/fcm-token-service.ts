import { AuthApiRole, getAuthApiUrl } from '@/shared/lib/api-endpoints';
import { apiFetch } from '@/shared/lib/fetch-manager';

type FcmTokenParams = {
  role: AuthApiRole;
  token: string;
  fcmToken: string;
  locale: string;
};

// The backend pushes new notifications to the FCM tokens saved for the user.
// `Accept-Language` (from `locale`) sets the language of those pushes.
export async function storeFcmToken({
  role,
  token,
  fcmToken,
  locale,
}: FcmTokenParams) {
  const body = new FormData();
  body.append('token', fcmToken);

  const { ok, message } = await apiFetch(`${getAuthApiUrl(role)}/store-token`, {
    method: 'POST',
    locale,
    token,
    body,
  });

  if (!ok) {
    throw new Error(message || 'Failed to save the notification token.');
  }
}

// Called during logout, so a 401 must not start a second sign-out.
export async function removeFcmToken({
  role,
  token,
  fcmToken,
  locale,
}: FcmTokenParams) {
  const body = new FormData();
  body.append('token', fcmToken);

  const { ok, message } = await apiFetch(
    `${getAuthApiUrl(role)}/remove-token`,
    {
      method: 'POST',
      locale,
      token,
      body,
      skipUnauthorizedHandler: true,
    },
  );

  if (!ok) {
    throw new Error(message || 'Failed to remove the notification token.');
  }
}
