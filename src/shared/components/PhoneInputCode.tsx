import * as React from 'react';
import { CheckIcon, ChevronDown } from 'lucide-react';
import * as RPNInput from 'react-phone-number-input';
import flags from 'react-phone-number-input/flags';
import countryLabels from 'react-phone-number-input/locale/en';

import { Button } from '@/shared/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/shared/components/ui/command';
import { Input } from '@/shared/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover';
import { ScrollArea } from '@/shared/components/ui/scroll-area';
import { cn } from '@/shared/lib/utils';
import { useTranslations } from 'next-intl';

type PhoneInputCodeProps = Omit<
  React.ComponentProps<'input'>,
  'onChange' | 'value' | 'ref' | 'error'
> &
  Omit<RPNInput.Props<typeof RPNInput.default>, 'onChange'> & {
    onChange?: (value: RPNInput.Value) => void;
    error?: boolean;
    /** Only national digits can be typed: the country comes from the select alone. */
    lockCountry?: boolean;
  };

const PhoneInputCode: React.ForwardRefExoticComponent<PhoneInputCodeProps> =
  React.forwardRef<
    React.ElementRef<typeof RPNInput.default>,
    PhoneInputCodeProps
  >(
    (
      {
        className,
        onChange,
        value,
        error,
        countrySelectProps,
        defaultCountry,
        lockCountry,
        ...props
      },
      ref,
    ) => {
      if (lockCountry) {
        return (
          <LockedCountryPhoneInput
            className={className}
            value={value}
            onChange={onChange}
            error={error}
            defaultCountry={defaultCountry}
            id={props.id}
            name={props.name}
            placeholder={props.placeholder}
            disabled={props.disabled}
            onBlur={props.onBlur}
          />
        );
      }

      return (
        <RPNInput.default
          ref={ref}
          className={cn('flex items-center justify-center gap-3', className)}
          flagComponent={FlagComponent}
          countrySelectComponent={CountrySelect}
          countrySelectProps={{
            ...countrySelectProps,
            fallbackCountry: defaultCountry,
          }}
          inputComponent={InputComponent}
          smartCaret={false}
          useNationalFormatForDefaultCountryValue
          value={value || undefined}
          /**
           * Handles the onChange event.
           *
           * react-phone-number-input might trigger the onChange event as undefined
           * when a valid phone number is not entered. To prevent this,
           * the value is coerced to an empty string.
           *
           * @param {E164Number | undefined} value - The entered value
           */
          onChange={(value) => onChange?.(value || ('' as RPNInput.Value))}
          numberInputProps={{ error }}
          defaultCountry={defaultCountry}
          {...props}
        />
      );
    },
  );
PhoneInputCode.displayName = 'PhoneInputCode';

const InputComponent = React.forwardRef<
  HTMLInputElement,
  React.ComponentProps<'input'> & { error?: boolean }
>(({ className, error, ...props }, ref) => (
  <Input
    aria-invalid={!!error}
    className={cn(
      className,
      error && 'border-red-500 focus-visible:ring-red-500',
    )}
    {...props}
    ref={ref}
  />
));
InputComponent.displayName = 'InputComponent';

const COUNTRY_OPTIONS: CountryEntry[] = RPNInput.getCountries()
  .map((country) => ({ value: country, label: countryLabels[country] }))
  .sort((first, second) => first.label.localeCompare(second.label));

// The country whose calling code the E.164 value starts with.
const getValueCountry = (value?: string): RPNInput.Country | undefined => {
  if (!value) return undefined;
  const phoneNumber = RPNInput.parsePhoneNumber(value);
  if (!phoneNumber) return undefined;
  return (
    phoneNumber.country ??
    RPNInput.getCountries().find(
      (country) =>
        RPNInput.getCountryCallingCode(country) ===
        phoneNumber.countryCallingCode,
    )
  );
};

type LockedCountryPhoneInputProps = Pick<
  React.ComponentProps<'input'>,
  'id' | 'name' | 'placeholder' | 'disabled' | 'onBlur' | 'className'
> & {
  value?: RPNInput.Value | string;
  onChange?: (value: RPNInput.Value) => void;
  error?: boolean;
  defaultCountry?: RPNInput.Country;
};

const ARABIC_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/g;

// The typed text as plain digits: Arabic-Indic (٠-٩) and Eastern Arabic (۰-۹)
// digits become 0-9, everything else is dropped.
const toDigits = (text: string) =>
  text
    .replace(ARABIC_DIGITS, (digit) => String(digit.charCodeAt(0) % 16))
    .replace(/\D/g, '');

// The national digits of an E.164 value, for the given calling code.
const getNationalDigits = (value: string, callingCode: string) => {
  if (value.startsWith(`+${callingCode}`)) {
    return value.slice(callingCode.length + 1);
  }
  return RPNInput.parsePhoneNumber(value)?.nationalNumber ?? toDigits(value);
};

// The input holds the national number only: the country comes from the select alone,
// so typing or clearing the number never changes it.
// Fully controlled (no internal number state or effects): the shown digits and the
// emitted E.164 value are both derived from `value` on every render.
const LockedCountryPhoneInput = ({
  className,
  value,
  onChange,
  error,
  defaultCountry,
  ...inputProps
}: LockedCountryPhoneInputProps) => {
  const [selectedCountry, setSelectedCountry] = React.useState<
    RPNInput.Country | undefined
  >(() => getValueCountry(value) ?? defaultCountry);

  // A value set from outside (e.g. loaded from the API) with another calling code wins.
  const valueCountry = getValueCountry(value);
  const country =
    valueCountry &&
    (!selectedCountry ||
      RPNInput.getCountryCallingCode(valueCountry) !==
        RPNInput.getCountryCallingCode(selectedCountry))
      ? valueCountry
      : selectedCountry;

  const callingCode = country ? RPNInput.getCountryCallingCode(country) : '';
  const nationalDigits = value ? getNationalDigits(value, callingCode) : '';

  // No length cap: a number that is too long is reported by the form's validation.
  const emit = (nextCountry: RPNInput.Country | undefined, digits: string) => {
    const code = nextCountry ? RPNInput.getCountryCallingCode(nextCountry) : '';
    onChange?.((digits ? `+${code}${digits}` : '') as RPNInput.Value);
  };

  const handleCountryChange = (nextCountry: RPNInput.Country) => {
    setSelectedCountry(nextCountry);
    if (nationalDigits) emit(nextCountry, nationalDigits);
  };

  return (
    <div className={cn('flex items-center justify-center gap-3', className)}>
      <CountrySelect
        value={country}
        options={COUNTRY_OPTIONS}
        onChange={handleCountryChange}
        disabled={inputProps.disabled}
      />
      <InputComponent
        {...inputProps}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        error={error}
        value={nationalDigits}
        onChange={(event) => emit(country, toDigits(event.target.value))}
      />
    </div>
  );
};

type CountryEntry = { label: string; value: RPNInput.Country | undefined };

type CountrySelectProps = {
  disabled?: boolean;
  value?: RPNInput.Country;
  options: CountryEntry[];
  onChange: (country: RPNInput.Country) => void;
  fallbackCountry?: RPNInput.Country;
};

const CountrySelect = ({
  disabled,
  value: selectedCountry,
  options: countryList,
  onChange,
  fallbackCountry,
}: CountrySelectProps) => {
  const t = useTranslations();
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);
  const [searchValue, setSearchValue] = React.useState('');
  const [isOpen, setIsOpen] = React.useState(false);
  const activeCountry = selectedCountry || fallbackCountry;

  return (
    <Popover
      open={isOpen}
      modal
      onOpenChange={(open) => {
        setIsOpen(open);
        if (open) {
          setSearchValue('');
        }
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className={cn(
            'flex h-13 w-28.5 items-center justify-between rounded-full border border-input bg-muted p-4 text-base shadow-xs transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm dark:bg-input/30',
            'focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50',
            'aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40',
            'disabled:bg-disabled',
          )}
          disabled={disabled}
        >
          <FlagComponent
            country={activeCountry as RPNInput.Country}
            countryName={activeCountry as string}
          />
          <PhoneCode
            country={activeCountry as RPNInput.Country}
            countryName={activeCountry as string}
          />

          <ChevronDown
            className={cn(
              '-mr-2 size-4 opacity-50',
              disabled ? 'hidden' : 'opacity-100',
            )}
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0">
        <Command>
          <CommandInput
            value={searchValue}
            onValueChange={(value) => {
              setSearchValue(value);
              setTimeout(() => {
                if (scrollAreaRef.current) {
                  const viewportElement = scrollAreaRef.current.querySelector(
                    '[data-radix-scroll-area-viewport]',
                  );
                  if (viewportElement) {
                    viewportElement.scrollTop = 0;
                  }
                }
              }, 0);
            }}
            placeholder={t('search-filter.country')}
          />
          <CommandList>
            <ScrollArea ref={scrollAreaRef} className="h-72">
              <CommandEmpty>{t('common.no-country-found')}</CommandEmpty>
              <CommandGroup>
                {countryList.map(({ value, label }) =>
                  value ? (
                    <CountrySelectOption
                      key={value}
                      country={value}
                      countryName={label}
                      selectedCountry={activeCountry}
                      onChange={onChange}
                      onSelectComplete={() => setIsOpen(false)}
                    />
                  ) : null,
                )}
              </CommandGroup>
            </ScrollArea>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

interface CountrySelectOptionProps extends RPNInput.FlagProps {
  selectedCountry?: RPNInput.Country;
  onChange: (country: RPNInput.Country) => void;
  onSelectComplete: () => void;
}

const CountrySelectOption = ({
  country,
  countryName,
  selectedCountry,
  onChange,
  onSelectComplete,
}: CountrySelectOptionProps) => {
  const handleSelect = () => {
    onChange(country);
    onSelectComplete();
  };

  return (
    <CommandItem className="gap-3" onSelect={handleSelect}>
      <FlagComponent country={country} countryName={countryName} />
      <span className="flex-1 text-sm">{countryName}</span>
      <span className="text-sm text-foreground/50">{`+${RPNInput.getCountryCallingCode(country)}`}</span>
      <CheckIcon
        className={`ml-auto size-4 ${country === selectedCountry ? 'opacity-100' : 'opacity-0'}`}
      />
    </CommandItem>
  );
};

const FlagComponent = ({ country, countryName }: RPNInput.FlagProps) => {
  const Flag = flags[country];

  return (
    <span className="country-flag-size">
      {Flag && <Flag title={countryName} />}
    </span>
  );
};
const PhoneCode = ({ country }: RPNInput.FlagProps) => {
  const code = country ? RPNInput.getCountryCallingCode(country) : '';

  return <span className="">{code && <span>{`+${code}`}</span>}</span>;
};

export { PhoneInputCode };
