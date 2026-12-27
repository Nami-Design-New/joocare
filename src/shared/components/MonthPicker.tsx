'use client';

import { useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/shared/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover';
import { isMonthValue, MIN_MONTH_YEAR } from '@/shared/lib/month-value';
import { cn } from '@/shared/lib/utils';

type MonthPickerProps = {
  /** Selected month as `YYYY-MM`. */
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  /** Earliest selectable month as `YYYY-MM`. */
  minMonth?: string;
  /** Latest selectable month as `YYYY-MM`. */
  maxMonth?: string;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  className?: string;
  align?: 'start' | 'center' | 'end';
  /** Shown while no month is selected. */
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  /** Marks the trigger as invalid (form error). */
  invalid?: boolean;
};

function toMonthValue(year: number, monthIndex: number) {
  return `${String(year).padStart(4, '0')}-${String(monthIndex + 1).padStart(2, '0')}`;
}

// Years shown at once in the year view.
const YEARS_PER_PAGE = 12;

// An empty or invalid value opens on the current year.
function parseYear(value: string) {
  return isMonthValue(value)
    ? Number(value.slice(0, 4))
    : new Date().getFullYear();
}

function yearPageStart(year: number) {
  return Math.floor(year / YEARS_PER_PAGE) * YEARS_PER_PAGE;
}

export default function MonthPicker({
  value,
  onChange,
  ariaLabel,
  minMonth,
  maxMonth,
  startIcon,
  endIcon,
  className,
  align = 'end',
  placeholder,
  disabled = false,
  id,
  invalid = false,
}: MonthPickerProps) {
  const t = useTranslations('common.month-picker');
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(() => parseYear(value));
  // Clicking the year switches to a grid of years, then back to the months.
  const [view, setView] = useState<'months' | 'years'>('months');
  const [pageStart, setPageStart] = useState(() =>
    yearPageStart(parseYear(value)),
  );
  const monthName = new Intl.DateTimeFormat(locale, {
    month: 'short',
    timeZone: 'UTC',
  });
  const monthLabel = new Intl.DateTimeFormat(locale, {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
  const yearLabel = new Intl.NumberFormat(locale, { useGrouping: false });
  const isOutOfRange = (month: string) =>
    (minMonth !== undefined && month < minMonth) ||
    (maxMonth !== undefined && month > maxMonth);
  // Shown the same way in every browser ("Dec 2021"); anything else counts as empty.
  const selectedLabel = isMonthValue(value)
    ? monthLabel.format(new Date(`${value}-01T00:00:00Z`))
    : '';
  const isYearOutOfRange = (candidate: number) =>
    candidate < MIN_MONTH_YEAR ||
    (minMonth !== undefined && toMonthValue(candidate, 11) < minMonth) ||
    (maxMonth !== undefined && toMonthValue(candidate, 0) > maxMonth);
  const isYearsView = view === 'years';

  function changeOpen(next: boolean) {
    if (next) {
      setYear(parseYear(value));
      setView('months');
    }
    setOpen(next);
  }

  function showYears() {
    setPageStart(yearPageStart(year));
    setView('years');
  }

  function selectYear(candidate: number) {
    setYear(candidate);
    setView('months');
  }

  function selectMonth(month: string) {
    onChange(month);
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={changeOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          id={id}
          aria-label={ariaLabel}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          className={cn('gap-1 font-normal', className)}
        >
          {startIcon}
          {selectedLabel ? (
            <span>{selectedLabel}</span>
          ) : (
            <span className="text-muted-foreground">{placeholder}</span>
          )}
          {endIcon}
        </Button>
      </PopoverTrigger>
      <PopoverContent align={align} className="w-64 p-3">
        <div className="mb-3 flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label={t(isYearsView ? 'previous-years' : 'previous-year')}
            disabled={
              isYearsView
                ? isYearOutOfRange(pageStart - 1)
                : isYearOutOfRange(year - 1)
            }
            onClick={() =>
              isYearsView
                ? setPageStart((current) => current - YEARS_PER_PAGE)
                : setYear((current) => current - 1)
            }
          >
            <ChevronLeft className="size-4 rtl:rotate-180" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-live="polite"
            aria-label={isYearsView ? undefined : t('choose-year')}
            disabled={isYearsView}
            onClick={showYears}
            className="h-8 rounded-full px-3 text-sm font-semibold disabled:opacity-100"
          >
            {isYearsView
              ? `${yearLabel.format(pageStart)} – ${yearLabel.format(pageStart + YEARS_PER_PAGE - 1)}`
              : yearLabel.format(year)}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label={t(isYearsView ? 'next-years' : 'next-year')}
            disabled={
              isYearsView
                ? isYearOutOfRange(pageStart + YEARS_PER_PAGE)
                : isYearOutOfRange(year + 1)
            }
            onClick={() =>
              isYearsView
                ? setPageStart((current) => current + YEARS_PER_PAGE)
                : setYear((current) => current + 1)
            }
          >
            <ChevronRight className="size-4 rtl:rotate-180" />
          </Button>
        </div>
        {isYearsView ? (
          <div className="grid grid-cols-3 gap-1.5">
            {Array.from({ length: YEARS_PER_PAGE }, (_, index) => {
              const candidate = pageStart + index;
              const selected = candidate === year;
              return (
                <Button
                  key={candidate}
                  type="button"
                  size="sm"
                  variant={selected ? 'default' : 'ghost'}
                  aria-pressed={selected}
                  disabled={isYearOutOfRange(candidate)}
                  onClick={() => selectYear(candidate)}
                  className="h-9 rounded-full text-xs font-normal"
                >
                  {yearLabel.format(candidate)}
                </Button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-1.5">
            {Array.from({ length: 12 }, (_, monthIndex) => {
              const month = toMonthValue(year, monthIndex);
              const selected = month === value;
              return (
                <Button
                  key={month}
                  type="button"
                  size="sm"
                  variant={selected ? 'default' : 'ghost'}
                  aria-pressed={selected}
                  disabled={isOutOfRange(month)}
                  onClick={() => selectMonth(month)}
                  className="h-9 rounded-full text-xs font-normal"
                >
                  {monthName.format(new Date(Date.UTC(year, monthIndex, 1)))}
                </Button>
              );
            })}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
