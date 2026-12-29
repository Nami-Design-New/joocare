'use client';

import type { ChangeEvent } from 'react';
import { useLocale } from 'next-intl';
import type { DropdownProps } from 'react-day-picker';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';

// Month and year menus of the calendar, in the site's own style instead of the
// browser's. Pass it to the calendar as `components={{ Dropdown }}`.
export default function CalendarDropdown({
  options,
  value,
  onChange,
  disabled,
  'aria-label': ariaLabel,
}: DropdownProps) {
  const locale = useLocale();

  // DayPicker only reads `target.value` from the event.
  function selectValue(next: string) {
    onChange?.({ target: { value: next } } as ChangeEvent<HTMLSelectElement>);
  }

  return (
    <Select
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      value={value === undefined ? undefined : String(value)}
      onValueChange={selectValue}
      disabled={disabled}
    >
      <SelectTrigger
        size="sm"
        aria-label={ariaLabel}
        // `relative`: stays above the arrows bar, which covers the whole row.
        className="relative h-8 w-auto gap-1 rounded-full border-none bg-transparent px-3 text-sm font-semibold shadow-none hover:bg-accent"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        position="popper"
        align="center"
        className="max-h-60 min-w-28 rounded-xl"
      >
        {options?.map((option) => (
          <SelectItem
            key={option.value}
            value={String(option.value)}
            disabled={option.disabled}
            className="rounded-lg"
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
