import { getSession } from 'next-auth/react';
import { notifyUnauthorized } from '@/shared/lib/fetch-manager';

// Returns the access token for a request. When the client session has none, the
// server session is checked before calling it expired; if it is really gone,
// the user is signed out and sent to the login page.
export async function getActiveAccessToken(token?: string) {
  if (token) return token;

  const session = await getSession();
  if (session?.accessToken) return session.accessToken;

  notifyUnauthorized(null, { sessionMissing: true });
  return null;
}
