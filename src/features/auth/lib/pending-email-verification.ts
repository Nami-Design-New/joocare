'use client';

import { PasswordResetRole } from './password-reset';

type PendingEmailVerification = {
  email: string;
  role: PasswordResetRole;
};

const STORAGE_KEY = 'joo_pending_email_verification';

// sessionStorage keeps the verification step across a page refresh. The
// in-memory copy keeps it working when storage is blocked.
let memoryPending: PendingEmailVerification | null = null;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function isPendingEmailVerification(
  value: unknown,
): value is PendingEmailVerification {
  if (typeof value !== 'object' || value === null) return false;
  const { email, role } = value as Record<string, unknown>;
  return (
    typeof email === 'string' &&
    email.length > 0 &&
    (role === 'candidate' || role === 'employer')
  );
}

function readStoredPending(): PendingEmailVerification | null {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    const parsed: unknown = JSON.parse(stored);
    return isPendingEmailVerification(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function subscribePendingEmailVerification(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getPendingEmailVerification(
  role: PasswordResetRole,
): string | null {
  const pending = readStoredPending() ?? memoryPending;
  return pending?.role === role ? pending.email : null;
}

export function savePendingEmailVerification(
  pending: PendingEmailVerification,
) {
  memoryPending = pending;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(pending));
  } catch {
    // Storage can be unavailable (private mode, blocked site data).
  }
  notify();
}

export function clearPendingEmailVerification() {
  memoryPending = null;
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear when storage is unavailable.
  }
  notify();
}
