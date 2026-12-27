'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useFormContext, useWatch } from 'react-hook-form';
import MultiSelectChipsField from '@/shared/components/MultiSelectChipsField';
import type { Option } from '@/shared/components/SelectInputField';
import { CUSTOM_CERTIFICATION_PREFIX, OTHER_OPTION } from '../../constants';
import type { LookupHook } from '../../hooks/useLookupOptions';
import { useSavedOptions } from '../../hooks/useSavedOptions';
import type { AdditionalInfoValues } from '../../types/additional-info.types';
import { withSavedOptions } from '../../utils/lookup-field';
import CustomCertificationDialog from './CustomCertificationDialog';
import { FIELD_CLASS_NAME } from './FormSelectField';
import LookupError from './LookupError';

type MultiSelectWithOtherFieldProps = {
  name: 'certifications';
  label: string;
  placeholder: string;
  otherPlaceholder: string;
  useLookup: LookupHook;
  disabled?: boolean;
};

// Multi-select with "Other" first. Picking "Other" opens a modal instead of
// adding an "Other" chip; each typed value is added directly as a chip.
export default function MultiSelectWithOtherField({
  name,
  label,
  placeholder,
  otherPlaceholder,
  useLookup,
  disabled = false,
}: MultiSelectWithOtherFieldProps) {
  const t = useTranslations('candidatePage.additional-info.options');
  const { control, setValue } = useFormContext<AdditionalInfoValues>();
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const lookup = useLookup(search);
  const saved = useSavedOptions(name);
  const selected = useWatch({ control, name });

  const customOptions = useMemo<Option[]>(
    () =>
      selected
        .filter((item) => item.startsWith(CUSTOM_CERTIFICATION_PREFIX))
        .map((item) => ({
          value: item,
          label: item.slice(CUSTOM_CERTIFICATION_PREFIX.length),
        })),
    [selected],
  );

  const options = useMemo(
    () =>
      withSavedOptions(
        [
          { value: OTHER_OPTION, label: t('other') },
          ...lookup.options,
          ...customOptions,
        ],
        search ? [] : saved,
      ),
    [t, lookup.options, customOptions, search, saved],
  );

  const handleChange = (nextValues: string[]) => {
    if (nextValues.includes(OTHER_OPTION)) {
      setIsModalOpen(true);
      setValue(
        name,
        nextValues.filter((item) => item !== OTHER_OPTION),
        { shouldDirty: true },
      );
      return;
    }
    setValue(name, nextValues, { shouldDirty: true });
  };

  const handleAddCustom = (label: string) => {
    const normalized = label.toLowerCase();
    const exists = selected.some(
      (item) =>
        item.startsWith(CUSTOM_CERTIFICATION_PREFIX) &&
        item.slice(CUSTOM_CERTIFICATION_PREFIX.length).toLowerCase() ===
          normalized,
    );
    if (exists) return;

    setValue(name, [...selected, `${CUSTOM_CERTIFICATION_PREFIX}${label}`], {
      shouldDirty: true,
    });
  };

  return (
    <div className="flex min-w-0 flex-col gap-1">
      <MultiSelectChipsField
        control={control}
        name={name}
        label={label}
        placeholder={placeholder}
        {...lookup}
        options={options}
        disabled={disabled || lookup.disabled}
        onSearchChange={setSearch}
        onChange={handleChange}
        showSelectedCount
        chipVariant="outline"
        chipClassName="text-primary"
        className={FIELD_CLASS_NAME}
      />
      {lookup.isError && <LookupError />}
      <CustomCertificationDialog
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        placeholder={otherPlaceholder}
        onAdd={handleAddCustom}
      />
    </div>
  );
}
