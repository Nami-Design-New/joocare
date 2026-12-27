'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from '@/i18n/navigation';
import { useLogout } from '@/features/auth/hooks/useLogout';
import { UNAUTHORIZED_EVENT } from '@/shared/lib/fetch-manager';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';

function isSessionMissing(event: Event) {
  return (
    event instanceof CustomEvent &&
    (event.detail as { sessionMissing?: boolean } | null)?.sessionMissing ===
      true
  );
}

export default function UnauthorizedSessionHandler() {
  const t = useTranslations('candidatePage.toasts');
  const pathname = usePathname();
  const { logout } = useLogout();
  const { data: session } = useSession();
  const isHandlingUnauthorizedRef = useRef(false);

  useEffect(() => {
    if (session?.accessToken) {
      isHandlingUnauthorizedRef.current = false;
    }
  }, [session?.accessToken]);

  useEffect(() => {
    const handleUnauthorized = async (event: Event) => {
      if (
        isHandlingUnauthorizedRef.current ||
        (!session?.accessToken && !isSessionMissing(event))
      ) {
        return;
      }

      isHandlingUnauthorizedRef.current = true;

      const redirectTo = pathname.includes('/company')
        ? '/auth/employer/login'
        : '/auth/candidate/login';

      await logout({
        redirectTo,
        showSuccessToast: false,
        showErrorToast: false,
        toastAfterLogout: {
          type: 'error',
          message: t('session-expired'),
        },
      });
    };

    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);

    return () => {
      window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    };
  }, [logout, pathname, session?.accessToken, t]);

  return null;
}
