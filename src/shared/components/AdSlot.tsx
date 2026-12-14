'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

import { DESKTOP_MEDIA_QUERY } from '@/shared/constants';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery';
import { getAdsenseClientId } from '@/shared/lib/adsense';
import { cn } from '@/shared/lib/utils';

declare global {
  interface Window {
    adsbygoogle?: Record<string, never>[];
  }
}

type AdSlotProps = {
  slotId: string;
  className?: string;
  /** Render the ad only on desktop screens (`lg` and up). */
  desktopOnly?: boolean;
};

export default function AdSlot({
  slotId,
  className,
  desktopOnly = false,
}: AdSlotProps) {
  const t = useTranslations();
  const clientId = getAdsenseClientId();
  const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY);
  const isPushedRef = useRef(false);
  const isVisible = Boolean(clientId && slotId) && (!desktopOnly || isDesktop);

  useEffect(() => {
    if (!isVisible) {
      isPushedRef.current = false;
      return;
    }

    if (isPushedRef.current) return;

    isPushedRef.current = true;

    try {
      (window.adsbygoogle = window.adsbygoogle ?? []).push({});
    } catch {
      // AdSense throws when the ad is blocked or the slot is already filled.
    }
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <aside
      aria-label={t('common.ads.label')}
      className={cn(
        'flex flex-col gap-1 has-[ins[data-ad-status=unfilled]]:hidden',
        className,
      )}
    >
      <span className="text-xs text-muted-foreground">
        {t('common.ads.label')}
      </span>
      <ins
        className="adsbygoogle block min-h-62.5 w-full"
        data-ad-client={clientId ?? undefined}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
