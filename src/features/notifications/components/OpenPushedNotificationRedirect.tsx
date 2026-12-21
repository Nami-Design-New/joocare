'use client';

import { useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { useOpenPushedNotification } from '../hooks/useOpenPushedNotification';

// Opened by the service worker when a system notification is clicked and no
// Joocare tab is open. Moves on to the notification's page, or home.
export default function OpenPushedNotificationRedirect() {
  const t = useTranslations('header');
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status } = useSession();
  const openPushedNotification = useOpenPushedNotification();
  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (status === 'loading' || hasStartedRef.current) return;
    hasStartedRef.current = true;

    if (status === 'unauthenticated') {
      router.replace('/');
      return;
    }

    const pushed = {
      title: searchParams.get('title') ?? '',
      body: searchParams.get('body') ?? '',
      action: searchParams.get('action') || undefined,
      jobId: searchParams.get('job_id') || undefined,
    };

    void openPushedNotification(pushed, { replace: true }).then((opened) => {
      if (!opened) router.replace('/');
    });
  }, [openPushedNotification, router, searchParams, status]);

  return (
    <p className="py-10 text-center text-sm text-muted-foreground">
      {t('loading')}
    </p>
  );
}
