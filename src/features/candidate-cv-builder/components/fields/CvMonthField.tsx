'use client';

import { CalendarDays } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Controller, type FieldPath } from 'react-hook-form';
import MonthPicker from '@/shared/components/MonthPicker';
import { cn } from '@/shared/lib/utils';
import type { CvBuilderValues } from '../../types/cv-builder.types';
import { useFieldBackground, useFieldId } from './field-surface';

type CvMonthFieldProps = {
  name: FieldPath<CvBuilderValues>;
  label: string;
  disabled?: boolean;
};

// Month (`YYYY-MM`) picker bound to the CV builder form. Replaces
// `<input type="month">`, which Firefox and Safari show as plain text.
export default function CvMonthField({
  name,
  label,
  disabled = false,
}: CvMonthFieldProps) {
  const t = useTranslations('candidatePage.buildCv.common');
  const background = useFieldBackground();
  const id = useFieldId(name);

  return (
    <Controller<CvBuilderValues>
      name={name}
      render={({ field, fieldState }) => {
        const error = fieldState.error?.message;

        return (
          <div className="flex w-full flex-col">
            <label htmlFor={id} className="mx-1 mb-1 font-semibold">
              {label}
            </label>
            <MonthPicker
              id={id}
              value={String(field.value ?? '')}
              onChange={(value) => {
                field.onChange(value);
                field.onBlur();
              }}
              ariaLabel={label}
              placeholder={t('choose-month')}
              disabled={disabled}
              invalid={Boolean(error)}
              align="start"
              endIcon={
                <CalendarDays
                  aria-hidden
                  className="ms-auto size-5 text-muted-foreground"
                />
              }
              className={cn(
                'h-13 w-full justify-start rounded-full border-input p-4 text-sm shadow-xs',
                'aria-invalid:border-destructive aria-invalid:ring-destructive/20',
                'disabled:bg-disabled disabled:opacity-50',
                background,
              )}
            />
            {error && (
              <span className="mt-1 text-xs text-destructive">{error}</span>
            )}
          </div>
        );
      }}
    />
  );
}
