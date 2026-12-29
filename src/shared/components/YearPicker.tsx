'use client';

import type { Ref } from 'react';
import { CalendarDays } from 'lucide-react';
import { useLocale } from 'next-intl';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';

type YearPickerProps = {
  id: string;
  label: string;
  /** Selected year, e.g. `2021` ('' when empty). */
  value?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  /** Pass the form field's ref, so an invalid field gets the focus. */
  ref?: Ref<HTMLButtonElement>;
};

const FIRST_YEAR = 1900;

// Year field that looks like DateInputField and opens the same menu of years as
// its calendar, newest first and up to the current year.
export default function YearPicker({
  id,
  label,
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  disabled = false,
  ref,
}: YearPickerProps) {
  const locale = useLocale();
  const errorId = `${id}-error`;
  const currentYear = new Date().getFullYear();
  const years = Array.from(
    { length: currentYear - FIRST_YEAR + 1 },
    (_, index) => String(currentYear - index),
  );
  // A saved full date (`2021-05-01`) still selects its year.
  const selectedYear = value?.slice(0, 4) ?? '';

  return (
    <div className="flex w-full flex-col">
      <label htmlFor={id} className="mx-1 mb-1 font-semibold">
        {label}
      </label>
      <Select
        dir={locale === 'ar' ? 'rtl' : 'ltr'}
        value={selectedYear}
        onValueChange={(year) => {
          // The menu also reports '' when the form is reset.
          if (year) onChange(year);
        }}
        onOpenChange={(open) => {
          if (!open) onBlur?.();
        }}
        disabled={disabled}
      >
        <SelectTrigger
          ref={ref}
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          // The calendar icon replaces the menu's own arrow.
          className="w-full p-4 text-sm data-placeholder:text-muted-foreground [&>svg:last-child]:hidden"
        >
          <SelectValue placeholder={placeholder} />
          <CalendarDays aria-hidden className="size-5 text-muted-foreground" />
        </SelectTrigger>
        <SelectContent
          position="popper"
          align="start"
          className="max-h-60 min-w-28 rounded-xl"
        >
          {years.map((year) => (
            <SelectItem key={year} value={year} className="rounded-lg">
              {year}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && (
        <span id={errorId} className="mt-1 text-xs text-destructive">
          {error}
        </span>
      )}
    </div>
  );
}
