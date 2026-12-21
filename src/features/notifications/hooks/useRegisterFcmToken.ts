'use client';

import { useCallback, useEffect } from 'react';
import { useLocale } from 'next-intl';
import { useSession } from 'next-auth/react';
import { requestNotificationPermission } from '@/shared/hooks/requestNotificationPermission';
import { storeFcmToken } from '../service/fcm-token-service';
import {
  getFcmTokenRegistration,
  isSameFcmTokenRegistration,
  saveFcmTokenRegistration,
} from '../utils/fcm-token-storage';

// Saves the browser's FCM token on the backend after login, so new
// notifications are pushed to this browser in real time. Returns the same
// action for places that ask for permission again (the notifications drawer).
export function useRegisterFcmToken() {
  const locale = useLocale();
  const { data: session, status } = useSession();
  const role = session?.authRole;
  const accessToken = session?.accessToken;
  const userId = session?.user?.id;

  const register = useCallback(async () => {
    if (status !== 'authenticated' || !role || !accessToken || !userId) {
      return;
    }

    try {
      const fcmToken = await requestNotificationPermission();
      if (!fcmToken) return;

      const registration = { role, userId, locale, fcmToken };
      if (isSameFcmTokenRegistration(getFcmTokenRegistration(), registration))
        return;

      await storeFcmToken({ role, token: accessToken, fcmToken, locale });
      saveFcmTokenRegistration(registration);
    } catch {
      // Not shown to the user: the site works without push, and the token is
      // sent again on the next page load.
    }
  }, [status, role, accessToken, userId, locale]);

  useEffect(() => {
    void register();
  }, [register]);

  return useCallback(() => void register(), [register]);
}
