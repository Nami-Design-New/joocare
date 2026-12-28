import { ADSENSE_LIVE_HOSTS } from '@/shared/constants';

const ADSENSE_CLIENT_ID_PATTERN = /^ca-pub-\d+$/;

export function getAdsenseClientId(): string | null {
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim();

  if (!clientId || !ADSENSE_CLIENT_ID_PATTERN.test(clientId)) {
    return null;
  }

  return clientId;
}

export function isAdsenseLiveHost(hostname: string): boolean {
  return ADSENSE_LIVE_HOSTS.includes(hostname.toLowerCase());
}

// Shows placeholder boxes instead of real ads. Never active in production builds.
export function isAdsensePreview(): boolean {
  return (
    process.env.NODE_ENV !== 'production' &&
    process.env.NEXT_PUBLIC_ADSENSE_PREVIEW === 'true'
  );
}
