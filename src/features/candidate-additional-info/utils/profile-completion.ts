import { COMPLETION_SECTIONS } from '../constants';
import type {
  AdditionalInfoSectionKey,
  AdditionalInfoValues,
  CompletionItem,
} from '../types/additional-info.types';

// Fields that count towards a section for the answers given so far.
// A dependent field is only required once its parent makes it apply.
const SECTION_FIELDS: Record<
  AdditionalInfoSectionKey,
  (values: AdditionalInfoValues) => (keyof AdditionalInfoValues)[]
> = {
  qualifications: (values) => [
    'yearsInRole',
    'seniorityLevel',
    'educationLevel',
    'certifications',
    'professionalLicense',
    ...(values.professionalLicense
      ? ([
          'professionalLicenseCountries',
          'licenseStatus',
          'verificationStatus',
        ] as const)
      : []),
  ],
  languages: () => ['languages'],
  mobility: (values) => [
    'relocation',
    ...(values.relocation === 'yes' ? (['preferredCountries'] as const) : []),
    'drivingLicense',
    ...(values.drivingLicense === 'yes' ? (['licenseCountries'] as const) : []),
  ],
  career: () => ['designations', 'workLocations', 'industries', 'noticePeriod'],
  professional: () => ['clinicalPrivileges'],
  personal: () => [
    'nationality',
    'currentCountry',
    'visaStatus',
    'gender',
    'currentCity',
    'sponsorship',
    'maritalStatus',
    'religion',
  ],
  salary: () => ['currentSalary', 'expectedMin', 'expectedMax'],
};

// At least one language, and a proficiency for every chosen one.
const areLanguagesFilled = (
  languages: AdditionalInfoValues['languages'],
): boolean => {
  const chosen = languages.filter((item) => item.language);
  return chosen.length > 0 && chosen.every((item) => item.proficiency);
};

const isFilled = (
  values: AdditionalInfoValues,
  field: keyof AdditionalInfoValues,
): boolean => {
  if (field === 'languages') return areLanguagesFilled(values.languages);
  const value = values[field];
  return Array.isArray(value) ? value.length > 0 : Boolean(value);
};

// A section is done when all its applicable fields are filled; the percentage
// counts the same fields.
export function getProfileCompletion(values: AdditionalInfoValues) {
  const sections = COMPLETION_SECTIONS.map((section) => ({
    section,
    fields: SECTION_FIELDS[section](values),
  }));
  const items: CompletionItem[] = sections.map(({ section, fields }) => ({
    section,
    done: fields.every((field) => isFilled(values, field)),
  }));
  const fields = sections.flatMap((entry) => entry.fields);
  const filled = fields.filter((field) => isFilled(values, field)).length;

  return { items, percent: Math.round((filled / fields.length) * 100) };
}
