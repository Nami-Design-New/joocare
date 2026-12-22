'use client';

import { useTranslations } from 'next-intl';
import {
  CV_PAGE_BREAK_ATTRIBUTE,
  CV_PAGE_BREAK_GAP,
} from '../../utils/cv-page-breaks';

type CvPageBreaksProps = {
  /** Break positions in px from the top of the CV. */
  breaks: number[];
};

// Gaps that cut the white CV sheet into pages where the PDF starts a new one.
// They span the sheet's padding (p-4 / sm:p-6) so the pages look separate.
export default function CvPageBreaks({ breaks }: CvPageBreaksProps) {
  const t = useTranslations('candidatePage.buildCv.view');

  return breaks.map((top, index) => (
    <div
      key={top}
      {...{ [CV_PAGE_BREAK_ATTRIBUTE]: '' }}
      aria-hidden
      style={{ top: top - CV_PAGE_BREAK_GAP / 2, height: CV_PAGE_BREAK_GAP }}
      // body-bg is translucent: a card layer underneath keeps the CV from showing through.
      className="pointer-events-none absolute -inset-x-4 flex items-center justify-center bg-card before:absolute before:inset-0 before:bg-body-bg sm:-inset-x-6"
    >
      <span className="relative rounded-full bg-card px-3 py-0.5 text-xs text-muted-foreground">
        {t('page', { number: index + 2 })}
      </span>
    </div>
  ));
}
