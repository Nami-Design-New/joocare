import type { PushedNotification } from './notification-destination';

const NOTIFICATION_ICON = '/favicon.ico';

// Firebase shows a system notification only when no Joocare tab is visible, so
// the app shows it itself otherwise. `public/firebase-messaging-sw.js` handles
// the click and reads `action`/`job_id` from `data`.
export async function showSystemNotification(
  { title, body, action, jobId }: PushedNotification,
  // Every open tab receives the push; the same tag keeps one notification.
  tag?: string,
) {
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    await registration?.showNotification(title, {
      body,
      tag,
      icon: NOTIFICATION_ICON,
      data: { action: action ?? '', job_id: jobId ?? '' },
    });
  } catch {
    // Permission was removed or notifications are unsupported: the in-app
    // toast is still shown.
  }
}
