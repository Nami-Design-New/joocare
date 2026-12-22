import type { Option } from '../components/SelectInputField';
import type { CountryLookup } from '../types/country.types';
import { resolveStorageUrl } from './storage-url';

// Maps countries to select options, with the flag as the option image.
export function toCountryOptions(countries: CountryLookup[]): Option[] {
  return countries
    .map((country) => ({
      label: country.title ?? country.name ?? '',
      value: String(country.id ?? ''),
      image: resolveStorageUrl(country.image) ?? undefined,
    }))
    .filter((option) => option.label && option.value);
}
