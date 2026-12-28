import Image from 'next/image';
import { Filter } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';

type PipelineToolbarProps = {
  selectedCount: number;
  total: number;
  allTotal: number;
  activeFiltersCount: number;
  onOpenFilters: () => void;
  onQuickMessage: () => void;
};

export default function PipelineToolbar({
  selectedCount,
  total,
  allTotal,
  activeFiltersCount,
  onOpenFilters,
  onQuickMessage,
}: PipelineToolbarProps) {
  const t = useTranslations('companyPage.candidates.pipeline');
  const hasFilters = activeFiltersCount > 0;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Button
        type="button"
        size="sm"
        disabled={!selectedCount}
        onClick={onQuickMessage}
        className="h-10 rounded-full px-5"
      >
        <Image
          src="/assets/company-projects/candidate-share.svg"
          alt=""
          width={18}
          height={18}
        />
        {t('quick-message', { count: selectedCount })}
      </Button>
      <div className="flex items-center gap-4">
        <p className="text-lg font-semibold" aria-live="polite">
          {hasFilters
            ? t('filtered-count', { count: total, total: allTotal })
            : t('count', { count: total })}
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={onOpenFilters}
          aria-haspopup="dialog"
          className={cn(
            'h-12 gap-2 rounded-full bg-card px-5 text-base',
            hasFilters && 'border-primary text-primary',
          )}
        >
          <Filter aria-hidden className="size-5" />
          {t('filters')}
          {hasFilters && (
            <span
              aria-label={t('active-filters-count', {
                count: activeFiltersCount,
              })}
              className="flex size-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground"
            >
              {activeFiltersCount}
            </span>
          )}
        </Button>
      </div>
    </div>
  );
}
