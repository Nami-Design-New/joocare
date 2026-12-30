import { getFirebaseMessaging } from '@/shared/lib/firebase';

const vapidKey =
  'BN6QG0Zje657Mj1OlWNjCOjD2kHBlcSt8KgtYsDQc91rlt3WSbRPojssPHNMj6UvAN8VKhDF9mN-XHHXoQcFsO4';
const PROMPTED_SESSION_KEY = 'notification-permission-prompted';
const SERVICE_WORKER_PATH = '/firebase-messaging-sw.js';

function hasSessionStorage() {
  try {
    return (
      typeof window !== 'undefined' &&
      typeof window.sessionStorage !== 'undefined'
    );
  } catch {
    return false;
  }
}

function canUseBrowserNotifications() {
  const serviceWorker =
    typeof navigator !== 'undefined' ? navigator.serviceWorker : undefined;

  return (
    typeof window !== 'undefined' &&
    'Notification' in window &&
    Boolean(serviceWorker) &&
    typeof serviceWorker?.register === 'function' &&
    typeof serviceWorker?.getRegistration === 'function' &&
    hasSessionStorage()
  );
}

// On a first visit the worker is still installing right after `register`, and
// subscribing to push before it is active throws an `AbortError`.
function waitForActiveWorker(registration: ServiceWorkerRegistration) {
  const worker = registration.installing ?? registration.waiting;
  if (registration.active || !worker) return Promise.resolve();

  return new Promise<void>((resolve, reject) => {
    const checkState = () => {
      if (worker.state === 'activated') {
        worker.removeEventListener('statechange', checkState);
        resolve();
      } else if (worker.state === 'redundant') {
        worker.removeEventListener('statechange', checkState);
        reject(new Error('Service worker installation failed.'));
      }
    };

    worker.addEventListener('statechange', checkState);
    checkState();
  });
}

async function registerMessagingServiceWorker() {
  console.info(
    '[Notifications] Checking service worker registration:',
    SERVICE_WORKER_PATH,
  );

  const serviceWorker = navigator.serviceWorker;
  if (!serviceWorker) {
    throw new Error('Service workers are unavailable.');
  }

  const existingRegistration = await serviceWorker
    .getRegistration(SERVICE_WORKER_PATH)
    .catch(() => undefined);

  if (existingRegistration) {
    console.info(
      '[Notifications] Reusing existing service worker registration.',
    );
    return existingRegistration;
  }

  console.info(
    '[Notifications] Registering firebase messaging service worker.',
  );
  return serviceWorker.register(SERVICE_WORKER_PATH, {
    scope: '/',
  });
}

// Firebase reuses the browser's push subscription even when it was made with
// another VAPID key, and pushes then never arrive. Dropping it makes getToken
// subscribe again with the current key.
async function removeOutdatedPushSubscription(
  registration: ServiceWorkerRegistration,
) {
  const subscription = await registration.pushManager.getSubscription();
  const subscribedKey = subscription?.options.applicationServerKey;
  if (!subscription || !subscribedKey) return;

  const encodedKey = btoa(String.fromCharCode(...new Uint8Array(subscribedKey)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  if (encodedKey !== vapidKey) await subscription.unsubscribe();
}

type RequestNotificationPermissionOptions = {
  forcePrompt?: boolean;
};

// Login and the header can ask at the same time; they share one request, so
// the second call gets the token instead of `null` while the prompt is open.
let pendingRequest: Promise<string | null> | null = null;

export function requestNotificationPermission(
  options: RequestNotificationPermissionOptions = {},
): Promise<string | null> {
  // Firebase or IndexedDB errors (e.g. a `VersionError` from storage left by
  // another app on the same origin) only turn push off; they never reach callers.
  pendingRequest ??= runPermissionFlow(options)
    .catch((error: unknown) => {
      console.warn('[Notifications] Push setup failed.', error);
      return null;
    })
    .finally(() => {
      pendingRequest = null;
    });

  return pendingRequest;
}

async function runPermissionFlow(
  options: RequestNotificationPermissionOptions,
): Promise<string | null> {
  const { forcePrompt = false } = options;

  if (!canUseBrowserNotifications()) {
    console.warn(
      '[Notifications] Messaging is unavailable or browser notifications are unsupported.',
    );
    return null;
  }

  const messaging = await getFirebaseMessaging();
  if (!messaging) {
    console.warn(
      '[Notifications] Messaging is unavailable or browser notifications are unsupported.',
    );
    return null;
  }

  console.info('[Notifications] Starting permission/token flow.', {
    currentPermission: Notification.permission,
    forcePrompt,
  });

  const promptedThisSession =
    window.sessionStorage.getItem(PROMPTED_SESSION_KEY) === 'true';

  if (Notification.permission === 'denied') {
    console.warn('[Notifications] Permission is denied in browser settings.');
    return null;
  }

  if (
    Notification.permission === 'default' &&
    promptedThisSession &&
    !forcePrompt
  ) {
    console.info(
      '[Notifications] Permission prompt already shown this session.',
    );
    return null;
  }

  let permission: NotificationPermission = Notification.permission;

  if (permission === 'default') {
    console.info('[Notifications] Requesting browser notification permission.');
    window.sessionStorage.setItem(PROMPTED_SESSION_KEY, 'true');
    permission = await Notification.requestPermission();
    console.info('[Notifications] Permission request resolved.', {
      permission,
    });
  }

  if (permission !== 'granted') {
    console.warn('[Notifications] Permission not granted.', { permission });
    return null;
  }

  const serviceWorkerRegistration = await registerMessagingServiceWorker();
  await waitForActiveWorker(serviceWorkerRegistration);
  console.info('[Notifications] Service worker ready.', {
    scope: serviceWorkerRegistration.scope,
  });

  await removeOutdatedPushSubscription(serviceWorkerRegistration);

  const { getToken } = await import('firebase/messaging');
  const token = await getToken(messaging, {
    vapidKey,
    serviceWorkerRegistration,
  });

  console.info('[Notifications] FCM token resolved.', {
    hasToken: Boolean(token),
    token,
  });
  return token;
}
