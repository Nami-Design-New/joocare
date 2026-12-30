'use client';

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { MessagePayload } from 'firebase/messaging';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import type { AuthApiRole } from '@/shared/lib/api-endpoints';
import { listenForMessages } from '@/shared/util/firebase-notifications';
import { notificationsQueryKey } from '../hooks/useGetAllNotifications';
import { useOpenPushedNotification } from '../hooks/useOpenPushedNotification';
import type { PushedNotification } from '../utils/notification-destination';
import { showSystemNotification } from '../utils/show-system-notification';
import {
  refreshUnreadCount,
  updateCachedUnreadCount,
} from '../utils/unread-count-cache';

// Sent by `public/firebase-messaging-sw.js` when a system notification is clicked.
const NOTIFICATION_TAP_MESSAGE = 'notification-tap';

function getPushedNotification(payload: MessagePayload): PushedNotification {
  const data = payload.data ?? {};
  return {
    title: payload.notification?.title ?? data.title ?? '',
    body: payload.notification?.body ?? data.message ?? data.body ?? '',
    action: data.action,
    jobId: data.job_id,
  };
}

const optionalString = (value: unknown) =>
  typeof value === 'string' && value ? value : undefined;

// Reads the click message from the service worker; anything else is ignored.
function readNotificationTap(value: unknown): PushedNotification | null {
  if (typeof value !== 'object' || value === null) return null;
  const { type, title, body, action, job_id } = value as Record<
    string,
    unknown
  >;
  if (type !== NOTIFICATION_TAP_MESSAGE) return null;

  return {
    title: typeof title === 'string' ? title : '',
    body: typeof body === 'string' ? body : '',
    action: optionalString(action),
    jobId: optionalString(job_id),
  };
}

type NotificationsPushListenerProps = {
  role: AuthApiRole;
  // Opens the drawer when a notification has no page of its own.
  onOpenNotifications: () => void;
};

// Handles pushes for a signed-in user: updates the bell and the list, shows a
// toast and a system notification while the tab is visible, and opens the page
// of a clicked notification.
export default function NotificationsPushListener({
  role,
  onOpenNotifications,
}: NotificationsPushListenerProps) {
  const t = useTranslations('header');
  const queryClient = useQueryClient();
  const openPushedNotification = useOpenPushedNotification();

  useEffect(() => {
    const openOrShowList = async (pushed: PushedNotification) => {
      const opened = await openPushedNotification(pushed);
      if (!opened) onOpenNotifications();
    };

    const stopListening = listenForMessages((payload) => {
      const pushed = getPushedNotification(payload);

      // Optimistic: the bell goes up at once, then the server count replaces it.
      void updateCachedUnreadCount(
        queryClient,
        role,
        (count) => count + 1,
      ).then(() => refreshUnreadCount(queryClient, role));
      void queryClient.invalidateQueries({
        queryKey: notificationsQueryKey(role),
      });

      const title = pushed.title || t('new-notification');
      void showSystemNotification({ ...pushed, title }, payload.messageId);

      // The button covers the whole toast, so a click anywhere opens it.
      const toastId = toast(
        <button
          type="button"
          className="text-start outline-none after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:ring-2 focus-visible:after:ring-ring"
          onClick={() => {
            toast.dismiss(toastId);
            void openOrShowList(pushed);
          }}
        >
          {title}
        </button>,
        {
          description: pushed.body || undefined,
          position: 'top-center',
        },
      );
    });

    const serviceWorker =
      typeof navigator !== 'undefined' ? navigator.serviceWorker : undefined;
    const handleServiceWorkerMessage = (event: MessageEvent<unknown>) => {
      const pushed = readNotificationTap(event.data);
      if (pushed) void openOrShowList(pushed);
    };
    serviceWorker?.addEventListener('message', handleServiceWorkerMessage);

    return () => {
      stopListening();
      serviceWorker?.removeEventListener('message', handleServiceWorkerMessage);
    };
  }, [onOpenNotifications, openPushedNotification, queryClient, role, t]);

  return null;
}
