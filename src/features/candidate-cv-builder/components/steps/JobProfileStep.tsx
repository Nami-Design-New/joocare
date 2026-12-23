'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useFormContext, useWatch } from 'react-hook-form';
import useGetExperiences from '@/shared/hooks/useGetExperiences';
import useGetJobTitles from '@/shared/hooks/useGetJobTitles';
import { OTHER_JOB_TITLE } from '../../constants/cv-builder-options';
import type { CvBuilderValues } from '../../types/cv-builder.types';
import CvSelectField from '../fields/CvSelectField';
import CvSwitchCard from '../fields/CvSwitchCard';
import CvTextField from '../fields/CvTextField';
import CvStepCard from '../wizard/CvStepCard';

// Step 3: job title (or a typed "Other" title), experience, specialty and the
// license / availability switches; the license switch asks for the license name.
export default function JobProfileStep() {
  const t = useTranslations('candidatePage.buildCv');
  const { setValue } = useFormContext<CvBuilderValues>();
  const [jobTitle, hasLicense] = useWatch<
    CvBuilderValues,
    ['jobProfile.jobTitle', 'jobProfile.hasLicense']
  >({ name: ['jobProfile.jobTitle', 'jobProfile.hasLicense'] });
  const [jobTitleSearch, setJobTitleSearch] = useState('');
  const [experienceSearch, setExperienceSearch] = useState('');
  const jobTitles = useGetJobTitles(jobTitleSearch);
  const experiences = useGetExperiences(experienceSearch);
  const jobTitleOptions = useMemo(
    () => [
      // Always first, so a title that isn't listed can be typed.
      { label: t('job-profile.other'), value: OTHER_JOB_TITLE },
      ...jobTitles.jobTitles
        .map((item) => ({
          label: String(item.title ?? item.name ?? ''),
          value: String(item.id ?? ''),
        }))
        .filter((item) => item.label && item.value),
    ],
    [jobTitles.jobTitles, t],
  );
  const experienceOptions = useMemo(
    () =>
      experiences.experiences
        .map((item) => ({
          label: String(item.title ?? item.name ?? ''),
          value: String(item.id ?? ''),
        }))
        .filter((item) => item.label && item.value),
    [experiences.experiences],
  );

  return (
    <CvStepCard
      title={t('job-profile.title')}
      description={t('job-profile.description')}
    >
      <CvSelectField
        name="jobProfile.jobTitle"
        label={t('job-profile.job-title')}
        placeholder={t('job-profile.job-title-placeholder')}
        options={jobTitleOptions}
        disabled={jobTitles.isLoading}
        withSearchInput
        onSearchChange={setJobTitleSearch}
        clearable
        onReachEnd={() => void jobTitles.fetchNextPage()}
        hasNextPage={jobTitles.hasNextPage}
        isFetchingNextPage={jobTitles.isFetchingNextPage}
        onSelectionChange={(option) =>
          setValue('jobProfile.jobTitleLabel', option?.label ?? '')
        }
      />
      {jobTitle === OTHER_JOB_TITLE && (
        <CvTextField
          name="jobProfile.otherJobTitle"
          label={t('job-profile.other-job-title')}
          placeholder={t('job-profile.other-job-title-placeholder')}
        />
      )}
      <CvSelectField
        name="jobProfile.yearsOfExperience"
        label={t('job-profile.years')}
        placeholder={t('job-profile.years-placeholder')}
        options={experienceOptions}
        disabled={experiences.isLoading}
        withSearchInput
        onSearchChange={setExperienceSearch}
        onSelectionChange={(option) =>
          setValue('jobProfile.experienceLabel', option?.label ?? '')
        }
        clearable
        onReachEnd={() => void experiences.fetchNextPage()}
        hasNextPage={experiences.hasNextPage}
        isFetchingNextPage={experiences.isFetchingNextPage}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <CvTextField
          name="jobProfile.specialty"
          label={t('job-profile.specialty')}
          placeholder={t('job-profile.specialty-placeholder')}
        />
        <CvTextField
          name="jobProfile.subspecialty"
          label={t('job-profile.subspecialty')}
          hint={t('common.optional')}
          placeholder={t('job-profile.subspecialty-placeholder')}
        />
      </div>
      <CvSwitchCard
        name="jobProfile.hasLicense"
        title={t('job-profile.license')}
        description={t('job-profile.license-description')}
      />
      {hasLicense && (
        <CvTextField
          name="jobProfile.licenseName"
          label={t('job-profile.license-name')}
          placeholder={t('job-profile.license-name-placeholder')}
        />
      )}
      <CvSwitchCard
        name="jobProfile.availableNow"
        title={t('job-profile.available')}
        description={t('job-profile.available-description')}
      />
    </CvStepCard>
  );
}
