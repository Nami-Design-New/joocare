'use client';

import { useCallback } from 'react';
import { useLocale } from 'next-intl';
import { useSession } from 'next-auth/react';
import { useTopLoader } from 'nextjs-toploader';
import { usePathname, useRouter } from '@/i18n/navigation';
import { getNotifications } from '../service/notifications-service';
import {
  findPushedNotification,
  getListNotificationTarget,
  getNotificationDestination,
  type NotificationTarget,
  type PushedNotification,
} from '../utils/notification-destination';
import { useMarkAsRead } from './useMarkAsRead';

type OpenOptions = {
  // Replace the current history entry (used by the page a closed-tab click opens).
  replace?: boolean;
};

// Opens the page of a pushed notification and marks it read. The route comes
// from the push's `action`/`jobId`, or from the matching list item when the
// push has none. Resolves to `true` when it navigated, so callers can fall back.
export function useOpenPushedNotification() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const topLoader = useTopLoader();
  const { data: session } = useSession();
  const role = session?.authRole;
  const token = session?.accessToken;
  const { markAsReadAsync } = useMarkAsRead(role, token);

  return useCallback(
    async (
      pushed: PushedNotification,
      { replace = false }: OpenOptions = {},
    ) => {
      if (!role || !token) return false;

      const page = await getNotifications({ role, token, locale }).catch(
        () => null,
      );
      const notification = page
        ? findPushedNotification(page.data, pushed)
        : null;

      if (notification && !notification.is_read) {
        await markAsReadAsync(notification.id).catch(() => undefined);
      }

      const target: NotificationTarget | null = pushed.action
        ? { action: pushed.action, jobId: pushed.jobId }
        : notification
          ? getListNotificationTarget(notification)
          : null;
      const destination = target
        ? getNotificationDestination(role, target)
        : null;
      if (!destination) return false;

      if (destination !== pathname) {
        topLoader.start();
        if (replace) router.replace(destination);
        else router.push(destination);
      }
      return true;
    },
    [locale, markAsReadAsync, pathname, role, router, token, topLoader],
  );
}
