'use client';

import { useTranslations } from 'next-intl';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import LabelCheckbox from '@/shared/components/LabelCheckbox';
import type { ExperienceSelectField } from '@/shared/components/modals/ExperienceFormModal';
import { OTHER_JOB_TITLE } from '../../../constants/cv-builder-options';
import type { Option } from '@/shared/components/SelectInputField';
import type { CvBuilderValues } from '../../../types/cv-builder.types';
import CvSelectField from '../../fields/CvSelectField';
import CvTextField from '../../fields/CvTextField';
import CvMonthField from '../../fields/CvMonthField';
import { useFieldId } from '../../fields/field-surface';
import ResponsibilitiesField from './ResponsibilitiesField';

type ExperienceItemFieldsProps = {
  index: number;
  jobTitleField: ExperienceSelectField;
  employmentTypeField: ExperienceSelectField;
};

// Keeps a saved title listed (by its label) before the lookup page that has it loads.
function withSavedJobTitle(options: Option[], value: string, label?: string) {
  return value && label && !options.some((option) => option.value === value)
    ? [...options, { value, label }]
    : options;
}

// Fields of one work-experience card. "Other" job title asks for the title.
export default function ExperienceItemFields({
  index,
  jobTitleField,
  employmentTypeField,
}: ExperienceItemFieldsProps) {
  const t = useTranslations('candidatePage.buildCv.experience');
  const { setValue } = useFormContext<CvBuilderValues>();
  const path = `experience.items.${index}` as const;
  const currentlyWorkingId = useFieldId(`${path}.currentlyWorking`);
  const [jobTitle, currentlyWorking, jobTitleLabel] = useWatch<
    CvBuilderValues,
    [
      `${typeof path}.jobTitle`,
      `${typeof path}.currentlyWorking`,
      `${typeof path}.jobTitleLabel`,
    ]
  >({
    name: [
      `${path}.jobTitle`,
      `${path}.currentlyWorking`,
      `${path}.jobTitleLabel`,
    ],
  });

  return (
    <>
      <CvSelectField
        name={`${path}.jobTitle`}
        label={t('job-title')}
        required
        placeholder={t('job-title-placeholder')}
        options={withSavedJobTitle(
          jobTitleField.options,
          jobTitle,
          jobTitleLabel,
        )}
        disabled={jobTitleField.isLoading}
        // The CV shows the title's name; a typed title only applies to "Other".
        onSelectionChange={(option) => {
          const isOther = option?.value === OTHER_JOB_TITLE;
          setValue(
            `${path}.jobTitleLabel`,
            isOther ? '' : (option?.label ?? ''),
          );
          if (!isOther) setValue(`${path}.otherJobTitle`, '');
        }}
        withSearchInput
        onSearchChange={jobTitleField.onSearchChange}
        clearable
        onReachEnd={jobTitleField.onReachEnd}
        hasNextPage={jobTitleField.hasNextPage}
        isFetchingNextPage={jobTitleField.isFetchingNextPage}
      />
      {jobTitle === OTHER_JOB_TITLE && (
        <CvTextField
          name={`${path}.otherJobTitle`}
          label={t('other-job-title')}
          required
          placeholder={t('other-job-title-placeholder')}
        />
      )}
      <CvTextField
        name={`${path}.organization`}
        label={t('organization')}
        required
        placeholder={t('organization-placeholder')}
      />
      <CvSelectField
        name={`${path}.employmentType`}
        label={t('employment-type')}
        placeholder={t('employment-type-placeholder')}
        options={employmentTypeField.options}
        disabled={employmentTypeField.isLoading}
        onSelectionChange={(option) =>
          setValue(`${path}.employmentTypeLabel`, option?.label ?? '')
        }
        withSearchInput
        onSearchChange={employmentTypeField.onSearchChange}
        clearable
        onReachEnd={employmentTypeField.onReachEnd}
        hasNextPage={employmentTypeField.hasNextPage}
        isFetchingNextPage={employmentTypeField.isFetchingNextPage}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <CvMonthField
          name={`${path}.startDate`}
          label={t('start-date')}
          required
        />
        <div className="flex flex-col gap-3">
          <CvMonthField
            name={`${path}.endDate`}
            label={t('end-date')}
            disabled={currentlyWorking}
          />
          <Controller<CvBuilderValues, `${typeof path}.currentlyWorking`>
            name={`${path}.currentlyWorking`}
            render={({ field }) => (
              <LabelCheckbox
                id={currentlyWorkingId}
                checked={field.value}
                onCheckedChange={(checked) => {
                  field.onChange(checked);
                  if (checked) setValue(`${path}.endDate`, '');
                }}
                className="text-sm text-muted-foreground"
              >
                {t('currently-working')}
              </LabelCheckbox>
            )}
          />
        </div>
      </div>
      <ResponsibilitiesField experienceIndex={index} />
    </>
  );
}
