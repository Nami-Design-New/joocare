'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

import { AD_SLOTS, DESKTOP_MEDIA_QUERY } from '@/shared/constants';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery';
import {
  getAdsenseClientId,
  isAdsenseLiveHost,
  isAdsensePreview,
} from '@/shared/lib/adsense';
import { cn } from '@/shared/lib/utils';

declare global {
  interface Window {
    adsbygoogle?: Record<string, never>[];
  }
}

type AdSlotProps = {
  slot: keyof typeof AD_SLOTS;
  className?: string;
  /** Render the ad only on desktop screens (`lg` and up). */
  desktopOnly?: boolean;
};

export default function AdSlot({
  slot,
  className,
  desktopOnly = false,
}: AdSlotProps) {
  const t = useTranslations();
  const clientId = getAdsenseClientId();
  const slotId = AD_SLOTS[slot];
  const isPreview = isAdsensePreview();
  const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY);
  const adRef = useRef<HTMLModElement>(null);
  const isPushedRef = useRef(false);
  const isEnabled = isPreview || Boolean(clientId && slotId);
  const isVisible = isEnabled && (!desktopOnly || isDesktop);

  useEffect(() => {
    if (!isVisible || isPreview) {
      isPushedRef.current = false;
      return;
    }

    if (isPushedRef.current) return;

    isPushedRef.current = true;

    if (isAdsenseLiveHost(window.location.hostname)) {
      adRef.current?.removeAttribute('data-adtest');
    }

    try {
      (window.adsbygoogle = window.adsbygoogle ?? []).push({});
    } catch {
      // AdSense throws when the ad is blocked or the slot is already filled.
    }
  }, [isVisible, isPreview]);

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
      {isPreview ? (
        <div className="flex min-h-62.5 w-full items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted text-sm text-muted-foreground">
          {slot}
        </div>
      ) : (
        // Test mode is the default; the effect removes it on live hosts only.
        <ins
          ref={adRef}
          className="adsbygoogle block min-h-62.5 w-full"
          data-adtest="on"
          data-ad-client={clientId ?? undefined}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      )}
    </aside>
  );
}
