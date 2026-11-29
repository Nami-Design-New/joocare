'use client';

import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type {
  PipelineFilterChip,
  PipelineFilterLabels,
} from '../../hooks/usePipelineFilters';

type PipelineActiveFiltersProps = {
  chips: PipelineFilterChip[];
  labels: PipelineFilterLabels;
  onRemove: (chip: PipelineFilterChip) => void;
  onClearAll: () => void;
};

export default function PipelineActiveFilters({
  chips,
  labels,
  onRemove,
  onClearAll,
}: PipelineActiveFiltersProps) {
  const t = useTranslations('companyPage.candidates.pipeline.chips');
  const tFilters = useTranslations('companyPage.candidates.filters-page');
  if (!chips.length) return null;

  // URL values are user-editable, so unknown ones fall back to the raw value.
  const translated = (key: string, value: string) =>
    tFilters.has(`${key}.${value}`) ? tFilters(`${key}.${value}`) : value;

  const getValue = (chip: PipelineFilterChip) => {
    switch (chip.id) {
      case 'country_id':
      case 'nationality_id':
      case 'recruiter_id':
      case 'assessment_id':
        return labels[chip.id] || chip.value;
      case 'medical_license':
        return translated('licenses', chip.value);
      case 'assessment_status':
        return translated('assessment-statuses', chip.value);
      case 'min_ai_score':
      case 'min_score_percent':
        return t('range', { min: chip.value || 0, max: chip.max || 100 });
      default:
        return chip.value;
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted-foreground">{t('label')}</span>
      {chips.map((chip) => {
        const text =
          chip.id === 'only_pinned'
            ? t('starred')
            : t('chip', { name: t(`names.${chip.id}`), value: getValue(chip) });
        return (
          <span
            key={chip.id}
            className="flex items-center gap-2 rounded-full border border-border bg-card py-1.5 ps-3 pe-2 text-sm"
          >
            <bdi>{text}</bdi>
            <button
              type="button"
              onClick={() => onRemove(chip)}
              aria-label={t('remove', { filter: text })}
              className="rounded-full p-0.5 text-muted-foreground hover:text-foreground"
            >
              <X aria-hidden className="size-3.5" />
            </button>
          </span>
        );
      })}
      <button
        type="button"
        onClick={onClearAll}
        className="text-sm font-medium text-destructive underline underline-offset-2"
      >
        {t('clear-all')}
      </button>
    </div>
  );
}
