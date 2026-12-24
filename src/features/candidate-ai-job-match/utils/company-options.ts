import type { Option } from '@/shared/components/SelectInputField';
import { resolveStorageUrl } from '@/shared/lib/storage-url';
import type { CompanyLookup } from '../types/ai-job-match.types';

// Maps companies to select options, with the logo as the option image.
export function toCompanyOptions(companies: CompanyLookup[]): Option[] {
  return companies
    .map((company) => ({
      label: company.title ?? company.name ?? '',
      value: String(company.id),
      image: resolveStorageUrl(company.image) ?? undefined,
    }))
    .filter((option) => option.label);
}
