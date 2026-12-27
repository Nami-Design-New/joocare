import { routing } from '@/i18n/routing';
import { settingService } from '@/shared/services/settings-services';
import MainProviders from '@/shared/providers/MainProviders';
import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { IBM_Plex_Sans_Arabic, Noto_Sans, Outfit } from 'next/font/google';
import { notFound } from 'next/navigation';
import '../globals.css';
import { getSharedOgImage } from '@/shared/util/metadata';
import AdSenseScript from '@/shared/components/AdSenseScript';
import { getAdsenseClientId } from '@/shared/lib/adsense';

function getMetadataBase() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!siteUrl) return undefined;

  try {
    return new URL(siteUrl);
  } catch {
    return undefined;
  }
}
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}
// Renders Arabic glyphs only: it sits behind the Latin fonts as their fallback.
// `adjustFontFallback` stays off on those fonts because the generated fallback
// is based on Arial, which would render Arabic before this font is reached.
const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm-plex-arabic',
  adjustFontFallback: false,
  preload: false,
});

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-outfit',
  adjustFontFallback: false,
  fallback: ['var(--font-ibm-plex-arabic)', 'sans-serif'],
});

const notoSans = Noto_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-noto-sans',
  adjustFontFallback: false,
  fallback: ['var(--font-ibm-plex-arabic)', 'sans-serif'],
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const metadataBase = getMetadataBase();
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    return { metadataBase };
  }

  const imageUrl = await getSharedOgImage(locale);
  const adsenseClientId = getAdsenseClientId();

  return {
    metadataBase,
    ...(adsenseClientId && {
      other: { 'google-adsense-account': adsenseClientId },
    }),
    title: 'Joocare - Find the best healthcare jobs',
    description: 'Discover your ideal healthcare job with Joocare...',
    icons: {
      icon: '/tab-icon.png',
      shortcut: '/tab-icon.png',
      apple: '/tab-icon.png',
    },
    openGraph: {
      title: 'Joocare - Find the best healthcare jobs',
      description: 'Discover your ideal healthcare job with Joocare...',
      siteName: 'Joocare',
      type: 'website',
      images: [{ url: imageUrl, width: 1200, height: 630, alt: 'Joocare' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Joocare - Find the best healthcare jobs',
      description: 'Discover your ideal healthcare job with Joocare...',
      images: [imageUrl],
    },
  };
}
type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function RootLayout({ children, params }: Props) {
  const { locale } = await params;

  // Validate locale
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Enable static rendering for next-intl
  setRequestLocale(locale);
  const [messages, initialSettings] = await Promise.all([
    getMessages(),
    settingService(locale).catch(() => null),
  ]);

  return (
    <html
      lang={locale}
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      className={`${outfit.variable} ${notoSans.variable} ${ibmPlexSansArabic.variable}`}
    >
      <body className={`antialiased ${outfit.className}`}>
        <MainProviders
          locale={locale}
          messages={messages}
          initialSettings={initialSettings}
        >
          <main className="min-h-screen max-md:min-h-dvh">{children}</main>
        </MainProviders>
        <AdSenseScript />
      </body>
    </html>
  );
}
