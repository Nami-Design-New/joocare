'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';

type CvPagePaginationProps = {
  /** Zero-based current page. */
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
};

// Page dots + "Next Page" / "Previous Page" under the CV preview (Figma
// cv/reference-style/fresh-graduate). The last page shows "Previous Page".
export default function CvPagePagination({
  page,
  pageCount,
  onPageChange,
}: CvPagePaginationProps) {
  const t = useTranslations('candidatePage.buildCv.view');
  const isLast = page === pageCount - 1;

  return (
    <nav
      aria-label={t('pages-label')}
      className="flex flex-col items-center gap-4"
    >
      <ol className="flex items-center gap-2">
        {Array.from({ length: pageCount }, (_, index) => {
          const isCurrent = index === page;
          return (
            <li key={index}>
              <button
                type="button"
                onClick={() => onPageChange(index)}
                aria-label={t('page', { number: index + 1 })}
                aria-current={isCurrent ? 'page' : undefined}
                className={cn(
                  'flex size-7 items-center justify-center rounded-full border border-cv-builder-primary text-xs font-medium transition-colors',
                  isCurrent
                    ? 'bg-cv-builder-primary text-primary-foreground'
                    : 'text-cv-builder-primary hover:bg-cv-builder-primary/10',
                )}
              >
                {index + 1}
              </button>
            </li>
          );
        })}
      </ol>
      <Button
        type="button"
        onClick={() => onPageChange(isLast ? page - 1 : page + 1)}
        className="h-9.5 gap-2 rounded-full bg-cv-builder-primary px-6 text-sm font-normal hover:bg-cv-builder-primary/90"
      >
        {isLast ? (
          <>
            <ChevronLeft aria-hidden className="size-4 rtl:rotate-180" />
            {t('previous-page')}
          </>
        ) : (
          <>
            {t('next-page')}
            <ChevronRight aria-hidden className="size-4 rtl:rotate-180" />
          </>
        )}
      </Button>
    </nav>
  );
}
