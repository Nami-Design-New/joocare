'use client';

import { getPathname } from '@/i18n/navigation';
import { useLocale } from 'next-intl';
import { signOut, useSession } from 'next-auth/react';
import { getAuthApiUrl } from '@/shared/lib/api-endpoints';
import { apiFetch } from '@/shared/lib/fetch-manager';
import { useQueryClient } from '@tanstack/react-query';
import {
  type PendingLogoutToast,
  savePendingLogoutToast,
} from '@/features/auth/lib/pending-logout-toast';

type LogoutOptions = {
  redirectTo?: string;
  showSuccessToast?: boolean;
  showErrorToast?: boolean;
  // Shown after the redirect instead of the logout result toast.
  toastAfterLogout?: PendingLogoutToast;
};

export const useLogout = () => {
  const locale = useLocale();
  const { data: session } = useSession();
  const queryClient = useQueryClient();
  const logout = async (options: LogoutOptions = {}) => {
    const {
      redirectTo,
      showSuccessToast = true,
      showErrorToast = true,
      toastAfterLogout,
    } = options;
    const authRole = session?.authRole;
    const accessToken = session?.accessToken;
    const resolvedRedirectTo = redirectTo ?? '/';
    let pendingToast: PendingLogoutToast | null = null;

    try {
      if (authRole && accessToken) {
        const { ok, message } = await apiFetch(
          `${getAuthApiUrl(authRole)}/auth/logout`,
          {
            method: 'POST',
            locale,
            token: accessToken,
            body: new FormData(),
            skipUnauthorizedHandler: true,
          },
        );

        if (!ok) {
          throw new Error(message || 'Logout failed.');
        }

        if (showSuccessToast) {
          pendingToast = {
            type: 'success',
            message: message || 'Logged out successfully.',
          };
        }
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Logout failed.';
      if (showErrorToast) {
        pendingToast = { type: 'error', message };
      }
    } finally {
      await signOut({ redirect: false });
      queryClient.clear();
      const toastToShow = toastAfterLogout ?? pendingToast;
      if (toastToShow) savePendingLogoutToast(toastToShow);
      // Full page load: the client router cache still holds redirects resolved while
      // logged in (e.g. "/" -> "/for-employers"), so a soft navigation would reuse them.
      window.location.assign(getPathname({ href: resolvedRedirectTo, locale }));
    }
  };

  return { logout };
};
