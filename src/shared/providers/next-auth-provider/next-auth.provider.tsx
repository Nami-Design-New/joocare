'use client';

import { SessionProvider } from 'next-auth/react';
import React from 'react';

export default function NextAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // No refetch on focus: one failed `/api/auth/session` request sets the client
  // session to null while the cookie is still valid, so a signed-in user is told
  // the session expired. A revoked token is still caught by the 401 handler.
  return (
    <SessionProvider refetchOnWindowFocus={false}>{children}</SessionProvider>
  );
}
