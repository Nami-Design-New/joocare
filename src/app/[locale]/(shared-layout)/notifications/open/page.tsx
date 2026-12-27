import { Suspense } from 'react';
import type { Metadata } from 'next';
import OpenPushedNotificationRedirect from '@/features/notifications/components/OpenPushedNotificationRedirect';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function OpenNotificationPage() {
  return (
    <Suspense>
      <OpenPushedNotificationRedirect />
    </Suspense>
  );
}
