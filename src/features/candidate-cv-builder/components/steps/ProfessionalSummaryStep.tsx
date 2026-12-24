'use client';

import { useTranslations } from 'next-intl';
import { Controller, useFormContext, useFormState } from 'react-hook-form';
import { Textarea } from '@/shared/components/ui/textarea';
import { useGetSuggestedCvSummary } from '../../hooks/useGetSuggestedCvSummary';
import type { CvBuilderValues } from '../../types/cv-builder.types';
import CvStepCard from '../wizard/CvStepCard';
import SummarySuggestion from './SummarySuggestion';

type ProfessionalSummaryStepProps = {
  /** Server id of the CV the suggestion is written for. */
  cvId: number | null;
};

// Last step: professional summary with a suggested text from the API
// (Refresh asks for a new one, Apply copies it).
export default function ProfessionalSummaryStep({
  cvId,
}: ProfessionalSummaryStepProps) {
  const t = useTranslations('candidatePage.buildCv.summary');
  const { setValue } = useFormContext<CvBuilderValues>();
  const { errors } = useFormState<CvBuilderValues>({ name: 'summary.text' });
  const error = errors.summary?.text?.message;
  const suggestion = useGetSuggestedCvSummary(cvId);

  return (
    <CvStepCard title={t('title')} description={t('description')}>
      <div className="flex flex-col">
        <div className="overflow-hidden rounded-3xl border border-border bg-card">
          <Controller<CvBuilderValues, 'summary.text'>
            name="summary.text"
            render={({ field, fieldState }) => (
              <Textarea
                {...field}
                id="summary-text"
                aria-label={t('label')}
                placeholder={t('placeholder')}
                aria-invalid={Boolean(fieldState.error)}
                aria-describedby={error ? 'summary-text-error' : undefined}
                className="h-42.5 resize-none rounded-none border-0 bg-transparent p-4 text-base shadow-none focus-visible:ring-0"
              />
            )}
          />
          <div className="border-t border-border p-3">
            <SummarySuggestion
              suggestion={suggestion.data ?? ''}
              isLoading={suggestion.isFetching}
              // No CV id: the suggestion can't be requested.
              isError={cvId === null || suggestion.isError}
              onRefresh={() => {
                if (cvId !== null) void suggestion.refetch();
              }}
              onApply={(text) =>
                setValue('summary.text', text, { shouldValidate: true })
              }
            />
          </div>
        </div>
        {error && (
          <span
            id="summary-text-error"
            className="mt-1 text-xs text-destructive"
          >
            {error}
          </span>
        )}
      </div>
    </CvStepCard>
  );
}
