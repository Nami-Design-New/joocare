'use client';

import { useSyncExternalStore } from 'react';
import type { PasswordResetRole } from '../lib/password-reset';
import {
  getPendingEmailVerification,
  subscribePendingEmailVerification,
} from '../lib/pending-email-verification';

// The email waiting for OTP verification, or null. It survives a page refresh.
export function usePendingEmailVerification(role: PasswordResetRole) {
  return useSyncExternalStore(
    subscribePendingEmailVerification,
    () => getPendingEmailVerification(role),
    () => null,
  );
}
