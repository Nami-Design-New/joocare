import { Figtree } from 'next/font/google';

export const assessmentBodyFont = Figtree({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  adjustFontFallback: false,
  fallback: ['var(--font-ibm-plex-arabic)', 'sans-serif'],
});
