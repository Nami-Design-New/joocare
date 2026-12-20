// Logout ends with a full page load, which wipes any toast on screen.
// The toast is kept in sessionStorage and shown again after the page loads.
const STORAGE_KEY = 'joocare:pending-logout-toast';

export type PendingLogoutToast = {
  type: 'success' | 'error';
  message: string;
};

const isPendingLogoutToast = (value: unknown): value is PendingLogoutToast => {
  if (typeof value !== 'object' || value === null) return false;
  const { type, message } = value as Record<string, unknown>;
  return (
    (type === 'success' || type === 'error') && typeof message === 'string'
  );
};

export const savePendingLogoutToast = (pendingToast: PendingLogoutToast) => {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(pendingToast));
  } catch {
    // Storage unavailable (e.g. private mode): the toast is skipped.
  }
};

export const takePendingLogoutToast = (): PendingLogoutToast | null => {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(STORAGE_KEY);
    const parsed: unknown = JSON.parse(raw);
    return isPendingLogoutToast(parsed) ? parsed : null;
  } catch {
    return null;
  }
};
