'use client';

import { CalendarDays } from 'lucide-react';
import { useTranslations } from 'next-intl';
import MonthPicker from '@/shared/components/MonthPicker';
import RequiredMark from '@/shared/components/RequiredMark';
import { cn } from '@/shared/lib/utils';

type MonthInputFieldProps = {
  id: string;
  label: string;
  /** Selected month as `YYYY-MM` ('' when empty). */
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  disabled?: boolean;
  /** Marks the label as required. */
  required?: boolean;
  /** Extra classes for the trigger, e.g. its background. */
  className?: string;
  containerStyles?: string;
};

// Labeled month field with a picker that works the same in every browser.
// Use it instead of `<input type="month">`, which Firefox and Safari show as
// plain text.
export default function MonthInputField({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  disabled = false,
  required = false,
  className,
  containerStyles,
}: MonthInputFieldProps) {
  const t = useTranslations('common.month-picker');
  const errorId = `${id}-error`;

  return (
    <div className={cn('flex w-full flex-col', containerStyles)}>
      <label htmlFor={id} className="mx-1 mb-1 font-semibold">
        {label}
        {required && <RequiredMark />}
      </label>
      <MonthPicker
        id={id}
        value={value}
        onChange={(month) => {
          onChange(month);
          onBlur?.();
        }}
        ariaLabel={label}
        placeholder={t('placeholder')}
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
          'h-13 w-full justify-start rounded-full border-input bg-muted p-4 text-sm shadow-xs',
          'aria-invalid:border-destructive aria-invalid:ring-destructive/20',
          'disabled:bg-disabled disabled:opacity-50',
          className,
        )}
      />
      {error && (
        <span id={errorId} className="mt-1 text-xs text-destructive">
          {error}
        </span>
      )}
    </div>
  );
}
