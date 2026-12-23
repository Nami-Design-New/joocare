import { mapCertificate } from '@/features/candidate-credentials/services/certificate-utils';
import { mapLicense } from '@/features/candidate-credentials/services/license-utils';
import { mapQualification } from '@/features/candidate-credentials/services/qualification-utils';
import { resolveStorageUrl } from '@/shared/lib/storage-url';
import { CANDIDATE_JOB_SEARCH_STATUSES } from '../constants/candidate-job-search-status';
import type {
  CandidateProfileApiItem,
  CandidateProfileDetail,
  CandidateProfileDetailKey,
  CandidateProfileLabels,
  ProjectCandidateProfile,
} from '../types/candidate-profile.types';

type ProfileLookup = { title?: string | null; name?: string | null };

function firstValue(...values: (string | null | undefined)[]) {
  return values.find(Boolean) ?? null;
}

function lookupName(item: ProfileLookup | string | null | undefined) {
  if (!item) return null;
  return typeof item === 'string' ? item : firstValue(item.title, item.name);
}

const isPresent = <T>(item: T | null): item is T => item !== null;

function lookupNames(items: ProfileLookup[] | null | undefined) {
  return (items ?? []).map(lookupName).filter(isPresent);
}

function displayBoolean(
  value: boolean | null | undefined,
  labels: CandidateProfileLabels,
) {
  if (value == null) return null;
  return value ? labels.yes : labels.no;
}

function formatDate(
  value: string | null | undefined,
  locale: string,
  options: Intl.DateTimeFormatOptions,
) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(locale, options).format(date);
}

const formatMonthYear = (value: string | null | undefined, locale: string) =>
  formatDate(value, locale, { month: 'short', year: 'numeric' });

const formatYear = (value: string | null | undefined, locale: string) =>
  formatDate(value, locale, { year: 'numeric' });

function languageName(code: string, locale: string) {
  try {
    return (
      new Intl.DisplayNames([locale], { type: 'language' }).of(code) ?? code
    );
  } catch {
    return code;
  }
}

function joinPeriod(start: string | null, end: string | null) {
  if (!start || !end || start === end) return start ?? end;
  return `${start} - ${end}`;
}

// Maps the company view of a candidate profile to the profile page model.
// Empty fields are `null` / `[]`, so the page can hide them.
export function mapCandidateProfile(
  item: CandidateProfileApiItem,
  labels: CandidateProfileLabels,
): ProjectCandidateProfile {
  const { locale } = labels;
  const fullPhone = item.phone
    ? [item.phone_code, item.phone].filter(Boolean).join(' ')
    : null;
  const location =
    [lookupName(item.city), lookupName(item.country)]
      .filter(Boolean)
      .join(', ') || null;
  const parsedAge = Number.parseInt(String(item.age), 10);
  const age = Number.isNaN(parsedAge) ? null : parsedAge;
  const experience = lookupName(item.experience);
  const preference = item.preference;
  const jobSearchStatus = preference?.job_search_status;
  const jobSearchStatusValue =
    typeof jobSearchStatus === 'object'
      ? jobSearchStatus?.value
      : jobSearchStatus;
  const details: { key: CandidateProfileDetailKey; value: string | null }[] = [
    { key: 'email', value: item.email },
    { key: 'location', value: location },
    { key: 'phone', value: fullPhone },
    { key: 'experience', value: experience },
    { key: 'specialty', value: lookupName(item.specialty) },
    { key: 'subspecialty', value: lookupName(item.subspecialty) },
    {
      key: 'age',
      value: age ? new Intl.NumberFormat(locale).format(age) : null,
    },
    {
      key: 'gender',
      value: item.gender ? labels.value('gender', item.gender) : null,
    },
    { key: 'religion', value: lookupName(item.religion) },
    {
      key: 'marital-status',
      value: item.marital_status
        ? labels.value('marital', item.marital_status)
        : null,
    },
  ];
  return {
    profile: {
      id: item.id,
      name: item.name,
      email: item.email,
      phone: item.phone,
      phoneCode: item.phone_code,
      fullPhone,
      unread_notifications_count: 0,
      image: resolveStorageUrl(item.image),
      cv: resolveStorageUrl(item.cv),
      cvFileName: null,
      cvFileSize: null,
      bio: item.bio?.trim() || null,
      age,
      location,
      jobTitle: firstValue(lookupName(item.job_title), item.title),
      experience,
      isProfileComplete: null,
      skills: (item.skills ?? []).flatMap((skill) => {
        const label = lookupName(skill);
        return label ? [{ id: String(skill.id), label }] : [];
      }),
      educations: (item.educations ?? []).map((education) => {
        const startYear = formatYear(education.start_date, locale);
        const endYear = formatYear(education.end_date, locale);
        return {
          id: String(education.id),
          university: education.university ?? '',
          degree: education.degree || null,
          gpa: education.gpa || null,
          period: joinPeriod(
            formatMonthYear(education.start_date, locale),
            formatMonthYear(education.end_date, locale),
          ),
          educationPeriod: joinPeriod(startYear, endYear),
          countryId: education.country_id ? String(education.country_id) : null,
          startDate: education.start_date,
          endDate: education.end_date,
        };
      }),
      experiences: (item.experiences ?? []).map((entry) => ({
        id: String(entry.id),
        title: firstValue(lookupName(entry.job_title), entry.title) ?? '',
        organization: entry.company || null,
        startDate: entry.start_date,
        endDate: entry.end_date,
        startDateLabel: formatMonthYear(entry.start_date, locale),
        endDateLabel: entry.is_current
          ? labels.present
          : formatMonthYear(entry.end_date, locale),
        isCurrent: entry.is_current,
        bullets: (entry.responsibilities ?? []).flatMap(
          ({ description }) => description || [],
        ),
      })),
      missing_score_items: [],
    },
    summary: {
      jobSearchStatus: CANDIDATE_JOB_SEARCH_STATUSES.find(
        ({ value }) => value === jobSearchStatusValue,
      )?.value,
      lastActive: formatDate(item.last_active_at, locale, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      details: details.filter((detail): detail is CandidateProfileDetail =>
        Boolean(detail.value),
      ),
      languages: (item.languages ?? []).map((language) => {
        const name = languageName(language.language, locale);
        const proficiency = language.proficiency_level;
        return proficiency
          ? `${name} (${labels.value('proficiency', proficiency)})`
          : name;
      }),
      drivingLicense: displayBoolean(item.has_driving_license, labels),
      licenseCountries: lookupNames(item.driving_license_countries),
    },
    careerPreferences: {
      desiredDesignations: (preference?.job_titles ?? [])
        .map((entry) => lookupName(entry.job_title))
        .filter(isPresent),
      preferredWorkLocations: lookupNames(item.relocation_countries),
      desiredIndustries: (preference?.domains ?? [])
        .map((entry) => lookupName(entry.domain))
        .filter(isPresent),
      noticePeriod: lookupName(preference?.availability),
      willingToRelocate: displayBoolean(item.willing_to_relocate, labels),
    },
    clinicalPrivileges: lookupNames(item.clinical_privileges),
    qualifications: (item.qualifications ?? [])
      .map((qualification) => {
        const mapped = mapQualification(qualification);
        return mapped
          ? {
              ...mapped,
              degree:
                firstValue(
                  qualification.degree,
                  qualification.title,
                  qualification.name,
                ) ?? '',
              university:
                firstValue(
                  qualification.university,
                  qualification.institution,
                ) ?? '',
              countryName: lookupName(qualification.country),
              image: resolveStorageUrl(qualification.image),
              period: joinPeriod(
                formatMonthYear(qualification.start_date, locale),
                formatMonthYear(qualification.end_date, locale),
              ),
            }
          : null;
      })
      .filter(isPresent),
    certificates: (item.certifications ?? [])
      .map((certificate) => {
        const mapped = mapCertificate(certificate);
        return mapped
          ? {
              ...mapped,
              name: firstValue(certificate.name, certificate.title) ?? '',
              company:
                firstValue(
                  certificate.company,
                  certificate.organization,
                  certificate.issuer,
                ) ?? '',
              image: resolveStorageUrl(certificate.image),
              period: joinPeriod(
                formatMonthYear(certificate.start_date, locale),
                formatMonthYear(certificate.end_date, locale),
              ),
            }
          : null;
      })
      .filter(isPresent),
    licenses: (item.licenses ?? [])
      .map((license) => {
        const mapped = mapLicense(license);
        return mapped
          ? {
              ...mapped,
              title: firstValue(license.title, license.name) ?? '',
              countryName: lookupName(license.country),
              number: firstValue(license.number, license.license_number) ?? '',
              image: resolveStorageUrl(license.image),
            }
          : null;
      })
      .filter(isPresent),
  };
}
