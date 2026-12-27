'use client';

import * as React from 'react';
import { cn } from '../lib/utils';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from './ui/combobox';
import { Button } from './ui/button';
import OptionImage from './OptionImage';
import RequiredMark from './RequiredMark';

export type Option = {
  label: string;
  value: string;
  image?: string;
  disabled?: boolean;
};

type SelectInputFieldProps = {
  label?: string;
  hint?: string;
  id: string;
  error?: string | boolean;
  containerStyles?: string;
  'aria-label'?: string;
  options: Option[];
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
  showPlaceholderImage?: string;
  disabled?: boolean;
  /** Marks the label as required. */
  required?: boolean;

  // pagination
  onReachEnd?: () => void;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;

  withSearchInput?: boolean;
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
  /**
   * The API does the searching, so its results are shown as they are. Without
   * it they are filtered again by label, which hides matches found by code or
   * by the name in another language. Only for lookups that send the search.
   */
  serverSearch?: boolean;
  /** Search results are on the way: show "Loading" instead of "No results". */
  isSearching?: boolean;
  portalContainer?: HTMLElement | null;
  allowDeselect?: boolean;
  clearOptionLabel?: string;
  // Label for a value that isn't in the loaded options (e.g. a value read from the URL).
  fallbackSelectedOption?: Option;
};

const CLEAR_OPTION = '__clear__';

export const SelectInputField = React.forwardRef<
  HTMLButtonElement,
  SelectInputFieldProps
>(
  (
    {
      label,
      hint,
      id,
      error,
      options,
      placeholder,
      value,
      onChange,
      className,
      showPlaceholderImage,
      containerStyles,
      disabled = false,
      required = false,
      onReachEnd,
      hasNextPage,
      isFetchingNextPage,
      withSearchInput = false,
      searchPlaceholder = '',
      onSearchChange,
      serverSearch = false,
      isSearching = false,
      portalContainer,
      allowDeselect = false,
      clearOptionLabel,
      fallbackSelectedOption,
      ...props
    },
    ref,
  ) => {
    const t = useTranslations();
    const resolvedSearchPlaceholder = searchPlaceholder || t('common.search');
    const listRef = React.useRef<HTMLDivElement | null>(null);
    const observerRef = React.useRef<IntersectionObserver | null>(null);
    const [rememberedOption, setRememberedOption] =
      React.useState<Option | null>(null);

    //  stable callback
    const handleObserver = React.useCallback(
      (node: HTMLDivElement | null) => {
        if (isFetchingNextPage) return;

        if (observerRef.current) {
          observerRef.current.disconnect();
        }

        observerRef.current = new IntersectionObserver(
          (entries) => {
            if (
              entries[0].isIntersecting &&
              hasNextPage &&
              !isFetchingNextPage
            ) {
              onReachEnd?.();
            }
          },
          {
            root: listRef.current,
            rootMargin: '100px', // preload before reaching bottom
          },
        );

        if (node) observerRef.current.observe(node);
      },
      [hasNextPage, isFetchingNextPage, onReachEnd],
    );

    const loadedSelectedOption = options?.find((o) => o.value === value);
    React.useEffect(() => {
      if (loadedSelectedOption) setRememberedOption(loadedSelectedOption);
    }, [loadedSelectedOption]);
    const selectedOption =
      loadedSelectedOption ??
      (rememberedOption?.value === value ? rememberedOption : undefined) ??
      (fallbackSelectedOption?.value === value
        ? fallbackSelectedOption
        : undefined);
    const lookupOptions =
      selectedOption && !loadedSelectedOption
        ? [selectedOption, ...options]
        : options;
    const displayedOptions =
      clearOptionLabel && value
        ? [{ value: CLEAR_OPTION, label: clearOptionLabel }, ...lookupOptions]
        : lookupOptions;

    // Options that didn't come from the search (the kept selected one) still
    // have to match the typed text.
    const filterServerResults = React.useCallback(
      (option: Option, query: string) =>
        options.some((item) => item.value === option.value) ||
        option.label.toLowerCase().includes(query.toLowerCase()),
      [options],
    );
    const searchFilter = serverSearch ? filterServerResults : undefined;

    return (
      <div className={cn('flex w-full flex-col', containerStyles)}>
        {label && (
          <div className="mx-1 mb-1 flex items-baseline gap-2">
            <label htmlFor={id} className="font-semibold">
              {label}
              {required && <RequiredMark />}
            </label>
            {hint ? (
              <span className="text-xs text-muted-foreground">{hint}</span>
            ) : null}
          </div>
        )}

        <Combobox
          id={id}
          items={displayedOptions}
          value={selectedOption ?? null}
          // Without a visible search input there is nothing for the user to
          // type, so the list must never be filtered down (it should behave
          // like a plain <select>). Base UI otherwise keeps an internal
          // query synced to the selected label, which can go stale after a
          // programmatic value change and silently drop items from the list.
          filter={withSearchInput ? searchFilter : null}
          // Base UI clears the search input on close without firing its onChange,
          // so the caller's search would keep the list limited to the last results.
          // Reset it on open (not on close) so the list doesn't change mid-close animation.
          onOpenChange={(open) => {
            if (open && withSearchInput) onSearchChange?.('');
          }}
          onValueChange={(option) => {
            const nextValue = (option as Option | null)?.value ?? '';

            if (nextValue === CLEAR_OPTION) {
              onChange?.('');
              return;
            }

            if (allowDeselect && nextValue === value) {
              onChange?.('');
              return;
            }

            // Keep the picked option: closing resets the search, so it may not
            // be in the loaded options any more.
            if (option) setRememberedOption(option as Option);
            onChange?.(nextValue);
          }}
          disabled={disabled}
        >
          <ComboboxTrigger
            ref={ref}
            {...props}
            render={
              <Button
                className={cn(
                  'h-13 w-full justify-between truncate rounded-full border-input bg-muted px-4 text-sm font-normal',
                  'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50',
                  'text-foreground disabled:bg-disabled',
                  error && 'border-destructive',
                  className,
                )}
                aria-invalid={!!error}
              />
            }
          >
            {selectedOption ? (
              <span className="flex min-w-0 items-center gap-2">
                {selectedOption.image && (
                  <OptionImage src={selectedOption.image} />
                )}
                <span className="truncate">{selectedOption.label}</span>
              </span>
            ) : (
              <span className="flex gap-1 text-xs text-muted-foreground md:text-sm">
                {showPlaceholderImage && (
                  <Image
                    src={showPlaceholderImage}
                    alt={t('common.placeholder-image-alt')}
                    width={30}
                    height={15}
                  />
                )}
                {placeholder || t('common.select-an-option')}
              </span>
            )}
          </ComboboxTrigger>

          <ComboboxContent portalContainer={portalContainer}>
            {withSearchInput && (
              <ComboboxInput
                showTrigger={false}
                placeholder={resolvedSearchPlaceholder}
                onChange={(event) =>
                  onSearchChange?.(event.currentTarget.value)
                }
              />
            )}

            <ComboboxEmpty>
              {t(isSearching ? 'common.loading' : 'common.no-results-found')}
            </ComboboxEmpty>

            <ComboboxList ref={listRef} className="max-h-60 overflow-y-auto">
              {(item: Option) => (
                <React.Fragment key={item.value}>
                  <ComboboxItem
                    key={item.value}
                    value={item}
                    className={cn(
                      value === item.value &&
                        'bg-accent text-accent-foreground',
                    )}
                  >
                    {item.image && <OptionImage src={item.image} />}
                    {item.label}
                  </ComboboxItem>

                  {item === displayedOptions[displayedOptions.length - 1] && (
                    <div ref={handleObserver} className="h-1" />
                  )}
                </React.Fragment>
              )}
            </ComboboxList>
            {isFetchingNextPage && (
              <div className="px-2 pb-2 text-center text-xs text-muted-foreground">
                {t('common.loading')}
              </div>
            )}
          </ComboboxContent>
        </Combobox>

        {error && (
          <span className="mt-1 text-[12px] text-red-500">{error}</span>
        )}
      </div>
    );
  },
);

SelectInputField.displayName = 'SelectInputField';
