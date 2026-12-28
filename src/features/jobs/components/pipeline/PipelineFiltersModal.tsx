'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { Star } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Checkbox } from '@/shared/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { InputField } from '@/shared/components/InputField';
import { SelectInputField } from '@/shared/components/SelectInputField';
import SearchInput from '@/shared/components/SearchInput';
import { Button } from '@/shared/components/ui/button';
import { STARRED_FILTER_VALUE } from '../../constants';
import { usePipelineFiltersForm } from '../../hooks/usePipelineFiltersForm';

type PipelineFiltersModalProps = {
  /** All the job's applicants, before filtering. */
  applicantsCount: number;
  jobTitle?: string | null;
  onClose: () => void;
};

// Applicants filters, over the candidates page. Mounted while open, so it
// always starts from the applied filters.
export default function PipelineFiltersModal({
  applicantsCount,
  jobTitle,
  onClose,
}: PipelineFiltersModalProps) {
  const t = useTranslations('companyPage.candidates.filters-page');
  // The select menus render inside the dialog, so they can scroll.
  const [modalContent, setModalContent] = useState<HTMLDivElement | null>(null);
  const { options, draft, updateDraft, resetAll, applyFilters } =
    usePipelineFiltersForm(onClose);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    applyFilters();
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        ref={setModalContent}
        className="flex max-h-[92dvh] w-[calc(100%-2rem)] max-w-4xl flex-col gap-0 overflow-hidden rounded-3xl bg-card p-0 sm:w-[calc(100%-2rem)] sm:min-w-0"
      >
        {/* `pr-12`: the close button sits at the physical right in both directions. */}
        <DialogHeader className="border-b border-border py-5 pr-12 pl-6 text-start sm:text-start md:pl-8">
          <DialogTitle className="text-xl font-semibold text-foreground sm:text-2xl">
            {t('title')}
          </DialogTitle>
          <DialogDescription>
            {t('description', {
              count: applicantsCount,
              job: jobTitle || t('unknown-job'),
            })}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto p-6 md:px-8">
            <section className="flex flex-col gap-4">
              <h3 className="text-base font-semibold text-foreground">
                {t('candidate-details')}
              </h3>
              <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
                <FilterField label={t('name')}>
                  <SearchInput
                    id="pipeline-filter-name"
                    value={draft.name}
                    onChange={(event) =>
                      updateDraft('name', event.target.value)
                    }
                    placeholder={t('search-name')}
                    iconClassName="size-4.5"
                    className="h-13 border border-border bg-card ps-11 shadow-none"
                  />
                </FilterField>
                <FilterField label={t('email')}>
                  <SearchInput
                    id="pipeline-filter-email"
                    value={draft.email}
                    onChange={(event) =>
                      updateDraft('email', event.target.value)
                    }
                    placeholder={t('search-email')}
                    iconClassName="size-4.5"
                    className="h-13 border border-border bg-card ps-11 shadow-none"
                  />
                </FilterField>
                <SelectInputField
                  portalContainer={modalContent}
                  id="pipeline-filter-country"
                  label={t('country')}
                  placeholder={t('select-country')}
                  options={options.countries}
                  value={draft.country_id}
                  onChange={(value) => updateDraft('country_id', value)}
                  withSearchInput
                  searchPlaceholder={t('search-countries')}
                  {...options.countryPaging}
                  className="h-13 border border-border bg-card"
                />
                <SelectInputField
                  portalContainer={modalContent}
                  id="pipeline-filter-nationality"
                  label={t('nationality')}
                  placeholder={t('select-nationality')}
                  options={options.countries}
                  value={draft.nationality_id}
                  onChange={(value) => updateDraft('nationality_id', value)}
                  withSearchInput
                  searchPlaceholder={t('search-countries')}
                  {...options.countryPaging}
                  className="h-13 border border-border bg-card"
                />
                <SelectInputField
                  portalContainer={modalContent}
                  id="pipeline-filter-license"
                  label={t('license-status')}
                  placeholder={t('select-license-status')}
                  options={options.licenses}
                  value={draft.medical_license}
                  onChange={(value) => updateDraft('medical_license', value)}
                  className="h-13 border border-border bg-card"
                />
                <SelectInputField
                  portalContainer={modalContent}
                  id="pipeline-filter-recruiter"
                  label={t('recruiter')}
                  placeholder={t('select-recruiter')}
                  options={options.recruiters}
                  value={draft.recruiter_id}
                  onChange={(value) => updateDraft('recruiter_id', value)}
                  className="h-13 border border-border bg-card"
                />
              </div>
              <label className="flex w-fit cursor-pointer items-center gap-3 font-semibold">
                <Checkbox
                  checked={draft.only_pinned === STARRED_FILTER_VALUE}
                  onCheckedChange={(checked) =>
                    updateDraft(
                      'only_pinned',
                      checked === true ? STARRED_FILTER_VALUE : '',
                    )
                  }
                  aria-label={t('starred-only')}
                  className="size-5 rounded-sm"
                />
                <Star
                  aria-hidden
                  className="size-4 fill-warning text-warning"
                />
                {t('starred-only')}
              </label>
            </section>

            <section className="flex flex-col gap-4 border-t border-border pt-5">
              <div>
                <h3 className="text-base font-semibold text-foreground">
                  {t('ai-match-score')}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t('score-description')}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <ScoreField
                  id="pipeline-min-score"
                  label={t('min-score')}
                  placeholder={t('score-min-placeholder')}
                  value={draft.min_ai_score}
                  onChange={(value) => updateDraft('min_ai_score', value)}
                />
                <ScoreField
                  id="pipeline-max-score"
                  label={t('max-score')}
                  placeholder={t('score-max-placeholder')}
                  value={draft.max_ai_score}
                  onChange={(value) => updateDraft('max_ai_score', value)}
                />
              </div>
            </section>

            <section className="flex flex-col gap-4 border-t border-border pt-5">
              <h3 className="text-base font-semibold text-foreground">
                {t('assessment')}
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <SelectInputField
                  portalContainer={modalContent}
                  id="pipeline-assessment-status"
                  label={t('assessment-status')}
                  placeholder={t('all-assessment-statuses')}
                  options={options.statuses}
                  value={draft.assessment_status}
                  onChange={(value) => updateDraft('assessment_status', value)}
                  className="h-13 border border-border bg-card"
                />
                <SelectInputField
                  portalContainer={modalContent}
                  id="pipeline-assessment"
                  label={t('assessment-name')}
                  placeholder={t('all-assessments')}
                  options={options.assessments}
                  value={draft.assessment_id}
                  onChange={(value) => updateDraft('assessment_id', value)}
                  {...options.assessmentPaging}
                  className="h-13 border border-border bg-card"
                />
                <ScoreField
                  id="pipeline-min-assessment-score"
                  label={t('min-assessment-score')}
                  placeholder={t('assessment-min-placeholder')}
                  value={draft.min_score_percent}
                  onChange={(value) => updateDraft('min_score_percent', value)}
                />
                <ScoreField
                  id="pipeline-max-assessment-score"
                  label={t('max-assessment-score')}
                  placeholder={t('assessment-max-placeholder')}
                  value={draft.max_score_percent}
                  onChange={(value) => updateDraft('max_score_percent', value)}
                />
              </div>
            </section>
          </div>

          <div className="flex justify-end gap-3 border-t border-border px-6 py-4 md:px-8">
            <Button
              type="button"
              variant="outline"
              onClick={resetAll}
              className="h-12 flex-1 rounded-full px-7 sm:flex-none"
            >
              {t('reset-all')}
            </Button>
            <Button
              type="submit"
              className="h-12 flex-1 rounded-full px-7 sm:flex-none"
            >
              {t('apply')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function FilterField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="px-1 text-sm font-semibold">{label}</span>
      {children}
    </div>
  );
}

function ScoreField({
  id,
  label,
  placeholder,
  value,
  onChange,
}: {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <InputField
      id={id}
      label={label}
      type="number"
      min={0}
      max={100}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="h-13 border border-border bg-card shadow-none"
    />
  );
}
