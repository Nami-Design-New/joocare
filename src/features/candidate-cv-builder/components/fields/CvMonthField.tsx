'use client';

import { Controller, type FieldPath } from 'react-hook-form';
import MonthInputField from '@/shared/components/MonthInputField';
import type { CvBuilderValues } from '../../types/cv-builder.types';
import { useFieldBackground, useFieldId } from './field-surface';

type CvMonthFieldProps = {
  name: FieldPath<CvBuilderValues>;
  label: string;
  disabled?: boolean;
  required?: boolean;
};

// Month (`YYYY-MM`) field bound to the CV builder form.
export default function CvMonthField({
  name,
  label,
  disabled = false,
  required = false,
}: CvMonthFieldProps) {
  const background = useFieldBackground();
  const id = useFieldId(name);

  return (
    <Controller<CvBuilderValues>
      name={name}
      render={({ field, fieldState }) => (
        <MonthInputField
          id={id}
          label={label}
          value={String(field.value ?? '')}
          onChange={field.onChange}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
          disabled={disabled}
          required={required}
          className={background}
        />
      )}
    />
  );
}
