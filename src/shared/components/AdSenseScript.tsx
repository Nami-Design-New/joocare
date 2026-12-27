import Script from 'next/script';

import { getAdsenseClientId } from '@/shared/lib/adsense';

export default function AdSenseScript() {
  const clientId = getAdsenseClientId();

  if (!clientId) return null;

  return (
    <Script
      id="adsense-script"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`}
      strategy="afterInteractive"
      crossOrigin="anonymous"
    />
  );
}
