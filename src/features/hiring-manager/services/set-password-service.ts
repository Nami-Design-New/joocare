import { getCompanyApiUrl } from '@/shared/lib/api-endpoints';
import { apiFetch } from '@/shared/lib/fetch-manager';
import type { SetPasswordRequest } from '../types/create-password.types';

// The invite token from the email link authorizes the new member's first password.
export async function setPasswordService({
  password,
  token,
  locale,
}: SetPasswordRequest) {
  const body = new FormData();
  body.append('password', password);

  const { ok, message } = await apiFetch(
    `${getCompanyApiUrl()}/auth/set-my-password`,
    {
      method: 'POST',
      token,
      locale,
      body,
      skipUnauthorizedHandler: true,
    },
  );
  if (!ok) throw new Error(message || '');

  return message;
}
