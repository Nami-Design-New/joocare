const ADSENSE_CLIENT_ID_PATTERN = /^ca-pub-\d+$/;

export function getAdsenseClientId(): string | null {
  const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID?.trim();

  if (!clientId || !ADSENSE_CLIENT_ID_PATTERN.test(clientId)) {
    return null;
  }

  return clientId;
}
