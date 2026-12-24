import { COMPLETION_SECTIONS } from '../constants';
import type {
  AdditionalInfoSectionKey,
  AdditionalInfoValues,
  CompletionItem,
} from '../types/additional-info.types';

const isFilled = (value: string | string[]): boolean =>
  Array.isArray(value) ? value.some(Boolean) : Boolean(value);

// Whether each required field of a section is filled. A follow-up field counts only
// while its parent answer asks for it (a "Yes", or a chosen license). Certifications,
// the license itself and religion are optional, so they are left out.
function getRequiredFields(
  values: AdditionalInfoValues,
): Record<AdditionalInfoSectionKey, boolean[]> {
  const filled = (...fields: (string | string[])[]) => fields.map(isFilled);
  const chosenLanguages = values.languages.filter(({ language }) => language);

  return {
    qualifications: [
      ...filled(
        values.yearsInRole,
        values.seniorityLevel,
        values.educationLevel,
      ),
      ...(values.professionalLicense
        ? filled(
            values.professionalLicenseCountries,
            values.licenseStatus,
            values.verificationStatus,
          )
        : []),
    ],
    // At least one language, and a proficiency level for each chosen one.
    languages: [
      chosenLanguages.length > 0,
      ...chosenLanguages.map(({ proficiency }) => isFilled(proficiency)),
    ],
    mobility: [
      ...filled(values.relocation, values.drivingLicense),
      ...(values.relocation === 'yes' ? filled(values.preferredCountries) : []),
      ...(values.drivingLicense === 'yes'
        ? filled(values.licenseCountries)
        : []),
    ],
    career: filled(
      values.designations,
      values.workLocations,
      values.industries,
      values.noticePeriod,
      values.jobSearchStatus,
    ),
    professional: filled(values.clinicalPrivileges),
    personal: filled(
      values.nationality,
      values.currentCountry,
      values.visaStatus,
      values.gender,
      values.currentCity,
      values.sponsorship,
      values.maritalStatus,
    ),
    salary: filled(
      values.currentSalary,
      values.expectedMin,
      values.expectedMax,
    ),
  };
}

// A section is done when all its required fields are filled; the percentage is the
// share of required fields filled across the tracked sections.
export function getProfileCompletion(values: AdditionalInfoValues) {
  const requiredFields = getRequiredFields(values);
  const items: CompletionItem[] = COMPLETION_SECTIONS.map((section) => ({
    section,
    done: requiredFields[section].every(Boolean),
  }));
  const fields = COMPLETION_SECTIONS.flatMap(
    (section) => requiredFields[section],
  );
  const filledCount = fields.filter(Boolean).length;

  return { items, percent: Math.round((filledCount / fields.length) * 100) };
}
