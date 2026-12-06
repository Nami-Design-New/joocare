import { OTHER_JOB_TITLE_VALUE } from '../constants';
import type {
  CvAutofillOptionLabels,
  CvAutofillValues,
  ExtractedCvData,
} from '../types/extract-cv.types';

type CurrentFormValues = {
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  jobTitle?: string;
  otherJobTitle?: string;
  country?: string;
  city?: string;
};

const isEmpty = (value: string | undefined) => !value || !value.trim();

const clean = (value: string | null | undefined) => value?.trim() || undefined;

const buildPhoneNumber = (data: ExtractedCvData) => {
  const digits = data.phone?.replace(/\D/g, '');
  const code = data.phone_code?.trim();

  if (!digits || !code) return undefined;

  return `${code.startsWith('+') ? code : `+${code}`}${digits}`;
};

/**
 * Returns only the fields the user left empty, filled from the extracted CV.
 * Fields the user already filled are never part of the result.
 */
export const getCvAutofillValues = (
  data: ExtractedCvData,
  current: CurrentFormValues,
): { values: CvAutofillValues; optionLabels: CvAutofillOptionLabels } => {
  const values: CvAutofillValues = {};
  const optionLabels: CvAutofillOptionLabels = {};

  const name = clean(data.name);
  if (name && isEmpty(current.fullName)) values.fullName = name;

  const email = clean(data.email);
  if (email && isEmpty(current.email)) values.email = email;

  const phoneNumber = buildPhoneNumber(data);
  if (phoneNumber && isEmpty(current.phoneNumber)) {
    values.phoneNumber = phoneNumber;
  }

  if (isEmpty(current.jobTitle)) {
    const jobTitle = clean(data.job_title);

    if (data.job_title_id) {
      const value = String(data.job_title_id);
      values.jobTitle = value;
      if (jobTitle) optionLabels.jobTitle = { value, label: jobTitle };
    } else if (jobTitle) {
      values.jobTitle = OTHER_JOB_TITLE_VALUE;
      if (isEmpty(current.otherJobTitle)) values.otherJobTitle = jobTitle;
    }
  }

  const countryId = data.country_id ? String(data.country_id) : undefined;
  const countryName = clean(data.country);
  const countryIsFilled = !isEmpty(current.country);

  if (countryId && !countryIsFilled) {
    values.country = countryId;
    if (countryName)
      optionLabels.country = { value: countryId, label: countryName };
  }

  // A CV city only makes sense with the CV country.
  const countryMatches = countryIsFilled
    ? current.country === countryId
    : Boolean(countryId);
  const cityId = data.city_id ? String(data.city_id) : undefined;
  const cityName = clean(data.city);

  if (cityId && countryMatches && isEmpty(current.city)) {
    values.city = cityId;
    if (cityName) optionLabels.city = { value: cityId, label: cityName };
  }

  return { values, optionLabels };
};

type SelectOption = { label: string; value: string };

/** Keeps an autofilled value visible when its option is not loaded yet. */
export const withExtractedOption = <T extends SelectOption>(
  options: T[],
  extracted?: SelectOption,
): SelectOption[] =>
  extracted && !options.some((option) => option.value === extracted.value)
    ? [extracted, ...options]
    : options;
