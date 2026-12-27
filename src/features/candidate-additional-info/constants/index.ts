import type {
  AdditionalInfoSectionKey,
  AdditionalInfoValues,
} from '../types/additional-info.types';

// Number of language rows in the form (the design allows up to 3 languages).
export const LANGUAGE_SLOTS = 3;

// Default salary currency: US Dollar (`/currencies` id 1).
export const DEFAULT_CURRENCY_ID = '1';

const ICONS_PATH = '/assets/icons/additional-info';

export const SECTION_ICONS: Record<AdditionalInfoSectionKey, string> = {
  qualifications: `${ICONS_PATH}/qualifications.svg`,
  languages: `${ICONS_PATH}/world.svg`,
  mobility: `${ICONS_PATH}/world.svg`,
  career: `${ICONS_PATH}/briefcase.svg`,
  professional: `${ICONS_PATH}/professional.svg`,
  personal: `${ICONS_PATH}/user.svg`,
  salary: `${ICONS_PATH}/salary.svg`,
};

export const MOBILITY_ICONS = {
  relocation: '/assets/icons/mobility/plane.svg',
  drivingLicense: '/assets/icons/mobility/car.svg',
} as const;

// Value of the "Other" choice in the multi-selects that accept free text.
export const OTHER_OPTION = 'other';

// Prefix stored in form state for custom certifications added via the "Other" modal.
export const CUSTOM_CERTIFICATION_PREFIX = '__custom__:';

// Value of the "Clear selection" option that empties a single select.
export const CLEAR_OPTION = '__clear__';

// Sections tracked by the profile completion checklist (in display order).
export const COMPLETION_SECTIONS: readonly AdditionalInfoSectionKey[] = [
  'qualifications',
  'languages',
  'mobility',
  'career',
  'professional',
  'personal',
];

// Form values before anything is saved.
export const EMPTY_ADDITIONAL_INFO: AdditionalInfoValues = {
  yearsInRole: '',
  seniorityLevel: '',
  educationLevel: '',
  certifications: [],
  professionalLicense: '',
  professionalLicenseCountries: [],
  licenseStatus: '',
  verificationStatus: '',
  languages: Array.from({ length: LANGUAGE_SLOTS }, () => ({
    language: '',
    proficiency: '',
  })),
  relocation: '',
  preferredCountries: [],
  drivingLicense: '',
  licenseCountries: [],
  designations: [],
  workLocations: [],
  industries: [],
  noticePeriod: '',
  jobSearchStatus: '',
  clinicalPrivileges: [],
  nationality: '',
  currentCountry: '',
  visaStatus: '',
  gender: '',
  currentCity: '',
  sponsorship: [],
  maritalStatus: '',
  religion: '',
  currentSalary: '',
  currentCurrency: DEFAULT_CURRENCY_ID,
  expectedMin: '',
  expectedMax: '',
  expectedCurrency: DEFAULT_CURRENCY_ID,
};
