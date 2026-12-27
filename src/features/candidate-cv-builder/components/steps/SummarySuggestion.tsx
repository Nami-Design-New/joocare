'use client';

import { RefreshCw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { cn } from '@/shared/lib/utils';

type SummarySuggestionProps = {
  suggestion: string;
  isLoading: boolean;
  isError: boolean;
  onRefresh: () => void;
  onApply: (suggestion: string) => void;
};

// Suggested summary box: the text (or its loading/error state), Refresh and Apply.
export default function SummarySuggestion({
  suggestion,
  isLoading,
  isError,
  onRefresh,
  onApply,
}: SummarySuggestionProps) {
  const t = useTranslations('candidatePage.buildCv.summary');

  return (
    <section
      aria-label={t('suggestion-label')}
      aria-busy={isLoading}
      className="flex flex-col gap-8 rounded-2xl bg-cv-builder-primary/8 p-3"
    >
      {isLoading ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      ) : isError ? (
        <p className="text-sm text-destructive">{t('suggestion-error')}</p>
      ) : suggestion ? (
        <p className="text-base leading-5 text-foreground">{suggestion}</p>
      ) : (
        <p className="text-sm text-muted-foreground">{t('suggestion-empty')}</p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          size="pill"
          onClick={onRefresh}
          disabled={isLoading}
          className="h-10 gap-2 border-border bg-card px-5 font-normal text-foreground"
        >
          <RefreshCw
            aria-hidden
            className={cn('size-5', isLoading && 'animate-spin')}
          />
          {t('refresh')}
        </Button>
        <Button
          type="button"
          size="pill"
          onClick={() => onApply(suggestion)}
          disabled={isLoading || isError || !suggestion}
          className="h-12.5 w-full bg-cv-builder-primary font-semibold hover:bg-cv-builder-primary/90 sm:w-56"
        >
          {t('apply')}
        </Button>
      </div>
    </section>
  );
}
