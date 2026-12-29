'use client';

import { useState, type Ref } from 'react';
import { format, isValid, parseISO } from 'date-fns';
import { CalendarDays } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { ar, enUS } from 'react-day-picker/locale';
import CalendarDropdown from '@/shared/components/CalendarDropdown';
import RequiredMark from '@/shared/components/RequiredMark';
import { Button } from '@/shared/components/ui/button';
import { Calendar } from '@/shared/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover';
import { cn } from '@/shared/lib/utils';

type DateInputFieldProps = {
  id: string;
  label: string;
  /** Selected date as `YYYY-MM-DD` ('' when empty). */
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  /** Earliest selectable date (a `YYYY-MM-DD` string or a date). */
  minDate?: Date | string;
  /** Latest selectable date (a `YYYY-MM-DD` string or a date). */
  maxDate?: Date | string;
  error?: string;
  disabled?: boolean;
  /** Marks the label as required. */
  required?: boolean;
  /** Extra classes for the trigger, e.g. its background. */
  className?: string;
  containerStyles?: string;
  /** Pass the form field's ref, so an invalid field gets the focus. */
  ref?: Ref<HTMLButtonElement>;
};

// Years listed when the field has no limit of its own.
const FIRST_YEAR = 1900;
const YEARS_AHEAD = 50;

// An empty or unreadable value counts as no date.
function toDate(value?: Date | string) {
  if (!value) return undefined;
  const date = typeof value === 'string' ? parseISO(value) : value;
  return isValid(date) ? date : undefined;
}

// Kept outside the component, so the menus don't remount on every render.
const CALENDAR_COMPONENTS = { Dropdown: CalendarDropdown };

export default function DateInputField({
  id,
  label,
  value,
  onChange,
  onBlur,
  minDate,
  maxDate,
  error,
  disabled = false,
  required = false,
  className,
  containerStyles,
  ref,
}: DateInputFieldProps) {
  const t = useTranslations('common.date-picker');
  const locale = useLocale();
  const isArabic = locale === 'ar';
  const [open, setOpen] = useState(false);
  const errorId = `${id}-error`;
  const selected = toDate(value);
  const min = toDate(minDate);
  const max = toDate(maxDate);
  // Day first in both languages: "2 Dec 2026".
  const selectedLabel =
    selected &&
    (isArabic
      ? selected.toLocaleDateString(locale, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : format(selected, 'd MMM yyyy'));

  function changeOpen(next: boolean) {
    setOpen(next);
    if (!next) onBlur?.();
  }

  function changeValue(next: string) {
    onChange(next);
    changeOpen(false);
  }

  return (
    <div className={cn('flex w-full flex-col', containerStyles)}>
      <label htmlFor={id} className="mx-1 mb-1 font-semibold">
        {label}
        {required && <RequiredMark />}
      </label>
      <Popover open={open} onOpenChange={changeOpen}>
        <PopoverTrigger asChild>
          <Button
            ref={ref}
            type="button"
            variant="outline"
            id={id}
            aria-label={selectedLabel ? `${label}: ${selectedLabel}` : label}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            disabled={disabled}
            className={cn(
              'h-13 w-full justify-between rounded-full border-input bg-muted p-4 text-sm font-normal shadow-xs',
              'aria-invalid:border-destructive aria-invalid:ring-destructive/20',
              'disabled:bg-disabled disabled:opacity-50',
              className,
            )}
          >
            <span className={cn(!selectedLabel && 'text-muted-foreground')}>
              {selectedLabel ?? t('placeholder')}
            </span>
            <CalendarDays
              aria-hidden
              className="size-5 text-muted-foreground"
            />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            mode="single"
            // Choosing the selected day again keeps it; the button below clears.
            required
            captionLayout="dropdown"
            components={CALENDAR_COMPONENTS}
            locale={isArabic ? ar : enUS}
            dir={isArabic ? 'rtl' : 'ltr'}
            formatters={{
              formatMonthDropdown: (month) =>
                month.toLocaleDateString(locale, { month: 'short' }),
            }}
            selected={selected}
            onSelect={(date) => changeValue(format(date, 'yyyy-MM-dd'))}
            defaultMonth={selected ?? min}
            startMonth={min ?? new Date(FIRST_YEAR, 0)}
            endMonth={
              max ?? new Date(new Date().getFullYear() + YEARS_AHEAD, 11)
            }
            disabled={[
              ...(min ? [{ before: min }] : []),
              ...(max ? [{ after: max }] : []),
            ]}
          />
          {selected && (
            <div className="border-t p-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full rounded-full"
                onClick={() => changeValue('')}
              >
                {t('clear')}
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>
      {error && (
        <span id={errorId} className="mt-1 text-xs text-destructive">
          {error}
        </span>
      )}
    </div>
  );
}
