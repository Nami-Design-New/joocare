'use client';

import { useTranslations } from 'next-intl';
import { useFormContext, useWatch } from 'react-hook-form';
import { LANGUAGE_SLOTS } from '../../constants';
import {
  useLanguageLookup,
  useProficiencyLookup,
} from '../../hooks/useLookupOptions';
import type { AdditionalInfoValues } from '../../types/additional-info.types';
import LookupSelectField from '../fields/LookupSelectField';
import InfoSection from '../InfoSection';

const SLOTS = Array.from({ length: LANGUAGE_SLOTS }, (_, index) => index);

export default function LanguagesSection() {
  const t = useTranslations('candidatePage.additional-info');
  const { control } = useFormContext<AdditionalInfoValues>();
  const languages = useWatch({ control, name: 'languages' });
  const chosenLanguages = (languages ?? []).map((item) => item.language);
  const takenByOtherSlots = (index: number) =>
    chosenLanguages.filter((value, position) => value && position !== index);

  return (
    <InfoSection section="languages">
      {SLOTS.map((index) => (
        <div
          key={index}
          className="grid grid-cols-1 items-start gap-5 md:grid-cols-2"
        >
          <LookupSelectField
            name={`languages.${index}.language`}
            label={t('fields.language')}
            placeholder={t('placeholders.select-language')}
            useLookup={useLanguageLookup}
            excludeValues={takenByOtherSlots(index)}
          />
          <LookupSelectField
            name={`languages.${index}.proficiency`}
            label={t('fields.proficiency')}
            placeholder={t('placeholders.select')}
            useLookup={useProficiencyLookup}
            searchable={false}
          />
        </div>
      ))}
    </InfoSection>
  );
}
