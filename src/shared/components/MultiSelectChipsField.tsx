'use client';

import { useState, type ComponentProps } from 'react';
import {
  type Control,
  Controller,
  type FieldPathByValue,
  type FieldValues,
} from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { MultiSelectInputField } from './MultiSelectInputField';
import RemovableChips from './RemovableChips';
import type { Option } from './SelectInputField';

type MultiSelectChipsFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPathByValue<T, string[]>;
  label: string;
  placeholder: string;
  options: Option[];
  portalContainer?: HTMLElement | null;
  disabled?: boolean;
  /** Show a "N selected" badge inside the field. */
  showSelectedCount?: boolean;
  className?: string;
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
  onReachEnd?: () => void;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  chipVariant?: ComponentProps<typeof RemovableChips>['variant'];
  chipClassName?: string;
  /** Show each option's image, or its first letter, in the list and the chips. */
  withAvatar?: boolean;
  hint?: string;
  onChange?: (values: string[]) => void;
};

// Multi-select whose selection is shown as removable chips under the field.
export default function MultiSelectChipsField<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  options,
  portalContainer,
  disabled,
  showSelectedCount = false,
  className,
  searchPlaceholder,
  onSearchChange,
  onReachEnd,
  hasNextPage,
  isFetchingNextPage,
  chipVariant,
  chipClassName,
  withAvatar,
  hint,
  onChange,
}: MultiSelectChipsFieldProps<T>) {
  const t = useTranslations('common');
  // Keep selected options, even when a search hides them from `options`.
  const [knownOptions, setKnownOptions] = useState(
    () => new Map<string, Option>(),
  );
  const hasNewOption = options.some((option) => {
    const known = knownOptions.get(option.value);
    return (
      known?.label !== option.label || Boolean(option.image && !known.image)
    );
  });
  if (hasNewOption) {
    setKnownOptions((current) => {
      const next = new Map(current);
      options.forEach((option) =>
        next.set(option.value, {
          ...option,
          image: option.image ?? next.get(option.value)?.image,
        }),
      );
      return next;
    });
  }

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const values: string[] = field.value ?? [];
        const handleChange = onChange ?? field.onChange;
        return (
          <div className="flex min-w-0 flex-col gap-3">
            <MultiSelectInputField
              id={name}
              label={label}
              placeholder={placeholder}
              options={options}
              value={values}
              onChange={handleChange}
              disabled={disabled}
              hideSelectedChips
              selectedCountLabel={
                showSelectedCount
                  ? t('selected-count', { count: values.length })
                  : undefined
              }
              withSearchInput
              searchPlaceholder={searchPlaceholder ?? placeholder}
              onSearchChange={onSearchChange}
              onReachEnd={onReachEnd}
              hasNextPage={hasNextPage}
              isFetchingNextPage={isFetchingNextPage}
              portalContainer={portalContainer}
              className={className}
              withAvatar={withAvatar}
            />
            <RemovableChips
              variant={chipVariant}
              chipClassName={chipClassName}
              withAvatar={withAvatar}
              items={values.map(
                (value) => knownOptions.get(value) ?? { value, label: value },
              )}
              onRemove={(value) =>
                handleChange(values.filter((item) => item !== value))
              }
            />
            {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
          </div>
        );
      }}
    />
  );
}
