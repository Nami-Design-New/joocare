'use client';

// Carries the shared fields from one register form to the other when the user
// switches account type, so they don't have to type them again.
export type RegisterHandoff = {
  name: string;
  email: string;
  phoneNumber: string;
};

const STORAGE_KEY = 'joo_register_handoff';

function isRegisterHandoff(value: unknown): value is RegisterHandoff {
  if (typeof value !== 'object' || value === null) return false;
  const { name, email, phoneNumber } = value as Record<string, unknown>;
  return (
    typeof name === 'string' &&
    typeof email === 'string' &&
    typeof phoneNumber === 'string'
  );
}

export function saveRegisterHandoff(handoff: RegisterHandoff) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(handoff));
  } catch {
    // Storage can be unavailable (private mode, blocked site data).
  }
}

// Reads the handoff once and removes it.
export function consumeRegisterHandoff(): RegisterHandoff | null {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    sessionStorage.removeItem(STORAGE_KEY);
    const parsed: unknown = JSON.parse(stored);
    return isRegisterHandoff(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
