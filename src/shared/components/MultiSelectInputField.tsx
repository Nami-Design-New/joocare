'use client';

import * as React from 'react';
import { cn } from '../lib/utils';
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from './ui/combobox';
import { Button } from './ui/button';
import OptionAvatar from './OptionAvatar';
import OptionImage from './OptionImage';
import { Option } from './SelectInputField';

// Module-level so the Combobox gets the same function on every render;
// a new one each render re-triggers its internal store sync.
const isSameOption = (item: Option | null, selectedItem: Option | null) =>
  item?.value === selectedItem?.value;

type MultiSelectInputFieldProps = {
  label?: string;
  id: string;
  error?: string | boolean;
  containerStyles?: string;
  options: Option[];
  placeholder?: string;
  value?: string[];
  onChange?: (value: string[]) => void;
  className?: string;
  disabled?: boolean;
  hint?: string;
  onReachEnd?: () => void;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  withSearchInput?: boolean;
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
  portalContainer?: HTMLElement | null;
  preloadOptions?: Option[];
  // Show only the placeholder in the trigger when the page renders the selection itself.
  hideSelectedChips?: boolean;
  // Badge shown next to the placeholder when chips are hidden, e.g. "2 selected".
  selectedCountLabel?: string;
  // Show each option's image, or its first letter, in a small circle.
  withAvatar?: boolean;
};

export const MultiSelectInputField = React.forwardRef<
  HTMLButtonElement,
  MultiSelectInputFieldProps
>(
  (
    {
      label,
      id,
      error,
      options,
      placeholder,
      value = [],
      onChange,
      className,
      containerStyles,
      disabled = false,
      hint,
      onReachEnd,
      hasNextPage,
      isFetchingNextPage,
      withSearchInput = false,
      searchPlaceholder = 'Search...',
      onSearchChange,
      portalContainer,
      preloadOptions = [],
      hideSelectedChips = false,
      selectedCountLabel,
      withAvatar = false,
      ...props
    },
    ref,
  ) => {
    const listRef = React.useRef<HTMLDivElement | null>(null);
    const observerRef = React.useRef<IntersectionObserver | null>(null);
    const [searchQuery, setSearchQuery] = React.useState('');
    // ✅ KEEP only this:
    const [optionsCache, setOptionsCache] = React.useState<Map<string, Option>>(
      () => {
        const map = new Map<string, Option>();
        // Seed with preloaded options on first mount
        preloadOptions?.forEach((o) => {
          if (o.value != null) map.set(o.value, o);
        });
        return map;
      },
    );

    React.useEffect(() => {
      setOptionsCache((prev) => {
        const next = new Map(prev);
        let changed = false;

        options.forEach((o) => {
          if (o.value == null) return;
          const cached = next.get(o.value);
          // A saved option may lack the image that the loaded one has.
          if (!cached || (o.image && !cached.image)) {
            next.set(o.value, o);
            changed = true;
          }
        });

        preloadOptions?.forEach((o) => {
          if (o.value != null && !next.has(o.value)) {
            next.set(o.value, o);
            changed = true;
          }
        });

        return changed ? next : prev;
      });
    }, [options, preloadOptions]);

    const cachedSelectedOptions = React.useMemo(
      () =>
        value
          .map((v) => optionsCache.get(v))
          .filter((o): o is Option => o !== undefined),
      [value, optionsCache],
    );

    // Merge cached selected options into the items list so the Combobox
    // never loses track of already-selected items when search filters change.
    const mergedItems = React.useMemo(() => {
      const currentValues = new Set(options.map((o) => o.value));
      const missingSelected = cachedSelectedOptions.filter(
        (o) => !currentValues.has(o.value),
      );
      // Keep the server-provided options ordering stable; append missing selected
      // items so they remain selectable/checked without being forced to the top.
      return [...options, ...missingSelected];
    }, [cachedSelectedOptions, options]);

    const selectedValuesSet = React.useMemo(() => new Set(value), [value]);

    // Items shown in the dropdown:
    // - follow current (server) `options` order
    // - filtered by the search input
    // - hide already-selected items (so they don't keep appearing in results)
    const displayItems = React.useMemo(() => {
      const query = searchQuery.trim().toLowerCase();
      const filtered = query
        ? options.filter((item) =>
            (item.label ?? '').toLowerCase().includes(query),
          )
        : options;

      return filtered.filter((item) => !selectedValuesSet.has(item.value));
    }, [options, searchQuery, selectedValuesSet]);

    const selectedOptions = React.useMemo(() => {
      const mergedMap = new Map(mergedItems.map((item) => [item.value, item]));
      return value
        .map((selectedValue) => mergedMap.get(selectedValue))
        .filter((option): option is Option => option !== undefined);
    }, [mergedItems, value]);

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
            rootMargin: '100px',
          },
        );

        if (node) observerRef.current.observe(node);
      },
      [hasNextPage, isFetchingNextPage, onReachEnd],
    );

    // const selectedOptions = options.filter((o) =>
    //   value.includes(o.value ?? ""),
    // );

    return (
      <div className={cn('flex w-full flex-col', containerStyles)}>
        {label && (
          <label htmlFor={id} className="mx-1 mb-1 font-semibold">
            {label}{' '}
            {hint && (
              <span className="mx-1 text-sm font-normal text-muted-foreground">
                {hint}
              </span>
            )}
          </label>
        )}

        <Combobox
          id={id}
          // Keep selected items in the combobox collection so checked state
          // doesn't break when options are paginated/searched.
          items={mergedItems}
          multiple
          value={selectedOptions}
          isItemEqualToValue={isSameOption}
          onValueChange={(raw) => {
            const selected = Array.from(
              new Set(
                (raw as Option[])
                  .map((o) => o.value)
                  .filter((v): v is string => Boolean(v)),
              ),
            );
            onChange?.(selected);
          }}
          disabled={disabled}
        >
          <ComboboxTrigger
            ref={ref}
            {...props}
            render={
              <Button
                variant="outline"
                className={cn(
                  // ── identical base styles to SelectInputField ──
                  'h-13 w-full justify-between rounded-full border-input bg-muted px-4 text-sm font-normal',
                  'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50',
                  'disabled:bg-disabled',
                  // expand height when chips wrap
                  selectedOptions.length > 0 &&
                    !hideSelectedChips &&
                    'h-auto min-h-13 rounded-4xl py-2',
                  error && 'border-destructive',
                  className,
                )}
                aria-invalid={!!error}
              />
            }
          >
            {selectedOptions.length > 0 && !hideSelectedChips ? (
              <span className="flex flex-wrap gap-1">
                {selectedOptions.map((o) => (
                  <span
                    key={o.value}
                    className="flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"
                  >
                    {o.image && <OptionImage src={o.image} />}
                    {o.label}
                  </span>
                ))}
              </span>
            ) : (
              <span className="flex min-w-0 flex-1 items-center justify-between gap-2">
                <span className="truncate text-muted-foreground">
                  {placeholder || 'Select options'}
                </span>
                {hideSelectedChips &&
                  selectedCountLabel &&
                  selectedOptions.length > 0 && (
                    <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                      {selectedCountLabel}
                    </span>
                  )}
              </span>
            )}
          </ComboboxTrigger>

          <ComboboxContent portalContainer={portalContainer}>
            {withSearchInput && (
              <ComboboxInput
                showTrigger={false}
                placeholder={searchPlaceholder}
                onChange={(event) => {
                  const nextValue = event.currentTarget.value;
                  setSearchQuery(nextValue);
                  onSearchChange?.(nextValue);
                }}
              />
            )}
            <ComboboxList ref={listRef} className="max-h-60 overflow-y-auto">
              {displayItems.length === 0 ? (
                <div className="px-2 py-2 text-center text-sm text-muted-foreground">
                  No results found.
                </div>
              ) : (
                <ComboboxCollection>
                  {(item: Option, index: number) => (
                    <ComboboxItem
                      key={item.value}
                      value={item}
                      className={cn(
                        'flex items-center gap-2',
                        value.includes(item.value ?? '') &&
                          'bg-accent text-accent-foreground',
                      )}
                    >
                      {withAvatar ? (
                        <OptionAvatar option={item} />
                      ) : (
                        item.image && <OptionImage src={item.image} />
                      )}
                      {item.label}
                    </ComboboxItem>
                  )}
                </ComboboxCollection>
              )}
              <div ref={handleObserver} className="h-1" />
            </ComboboxList>
            {isFetchingNextPage && (
              <div className="px-2 pb-2 text-center text-xs text-muted-foreground">
                Loading...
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

MultiSelectInputField.displayName = 'MultiSelectInputField';
