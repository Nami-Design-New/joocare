import { isMonthValue } from '@/shared/lib/month-value';
import { resolveStorageUrl } from '@/shared/lib/storage-url';
import { OTHER_JOB_TITLE } from '../constants/cv-builder-options';
import type {
  CandidateCv,
  CandidateCvDetail,
  CandidateCvExperience,
} from '../types/cv-document.types';
import type { CvBuilderValues } from '../types/cv-builder.types';
import { formatConferenceLocation } from './conference-location';

// Saved CVs return the level lowercased (`native`, `fluent`, ...), so look it
// up case-insensitively and keep the level text readable.
const LANGUAGE_LEVELS: Record<string, { level: string; rating: number }> = {
  native: { level: 'Native', rating: 5 },
  fluent: { level: 'Fluent', rating: 4 },
  advanced: { level: 'Advanced', rating: 4 },
  intermediate: { level: 'Intermediate', rating: 3 },
  beginner: { level: 'Beginner', rating: 2 },
  basic: { level: 'Basic', rating: 1 },
};

function toLanguageLevel(proficiency: string) {
  return LANGUAGE_LEVELS[proficiency.trim().toLowerCase()];
}

// Translated UI labels the CV document needs (data values stay as entered).
export type CvDocumentLabels = {
  present: string;
  freshGraduate: string;
  professionalProfile: string;
  professionalStrengths: string;
  specialty: (value: string) => string;
  subspecialty: (value: string) => string;
  /** Full name of a language code (`en` → English); the code when unknown. */
  languageName: (code: string) => string;
  licensed: string;
  licensedAs: (value: string) => string;
  availableNow: string;
};

const join = (parts: Array<string | undefined>, separator = ', ') =>
  parts.filter(Boolean).join(separator);

// "2014-07" → "7 / 2014".
function formatMonth(value: string) {
  const [year, month] = value.split('-');
  return year && month ? `${Number(month)} / ${year}` : value;
}

function formatPeriod(start: string, end: string) {
  return join([formatMonth(start), formatMonth(end)], ' : ');
}

// "2021-01" → "Jan 2021", for the work-experience dates.
function formatMonthName(value: string, locale: string) {
  return isMonthValue(value)
    ? new Intl.DateTimeFormat(locale, {
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(`${value}-01`))
    : '';
}

// Fresh-graduate text: "- " lines = strengths, every other line = profile
// (all of it, line breaks kept).
function parseFreshGraduateProfile(text: string) {
  const lines = text.split('\n').map((line) => line.trim());
  const strengths = lines
    .filter((line) => line.startsWith('-'))
    .map((line) => line.replace(/^-\s*/, ''))
    .filter(Boolean);
  const description = lines
    .filter((line) => !line.startsWith('-'))
    .join('\n')
    .trim();
  return { description, strengths };
}

// "Other" shows the typed title; a listed title shows its name.
function experienceTitle(item: CvBuilderValues['experience']['items'][number]) {
  return item.jobTitle === OTHER_JOB_TITLE
    ? item.otherJobTitle
    : item.jobTitleLabel || '';
}

function toExperiences(
  { experience }: CvBuilderValues,
  labels: CvDocumentLabels,
  locale: string,
): CandidateCvExperience[] {
  if (experience.freshGraduate) {
    return [
      {
        id: 'fresh-graduate',
        label: labels.freshGraduate,
        title: labels.professionalProfile,
        strengthsTitle: labels.professionalStrengths,
        ...parseFreshGraduateProfile(experience.profile),
      },
    ];
  }

  return experience.items
    .filter((item) => item.organization || experienceTitle(item))
    .map((item, index) => ({
      id: `experience-${index}`,
      label: join(
        [
          formatMonthName(item.startDate, locale),
          item.currentlyWorking
            ? labels.present
            : formatMonthName(item.endDate, locale),
        ],
        ' – ',
      ),
      title: experienceTitle(item),
      description: join([item.organization, item.employmentTypeLabel], ' · '),
      strengthsTitle: '',
      strengths: item.responsibilities
        .map(({ value }) => value)
        .filter(Boolean),
    }));
}

// Maps the wizard values to the shared CV document (employer + candidate views).
export function toCvDocument(
  values: CvBuilderValues,
  labels: CvDocumentLabels,
  locale: string,
): CandidateCv {
  const { personal, contact, jobProfile } = values;
  const formatDate = (date: string) =>
    date
      ? new Intl.DateTimeFormat(locale, {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }).format(new Date(date))
      : '';
  const additionalInfo: CandidateCvDetail[] = [
    { key: 'nationality', value: personal.nationalityLabel ?? '' },
    { key: 'year-of-birth', value: personal.yearOfBirth.slice(0, 4) },
    {
      key: 'marital-status',
      value: personal.maritalStatusLabel || personal.maritalStatus,
    },
  ];

  return {
    name: personal.fullName,
    // A photo uploaded in this session is a stored path (`images/...`).
    photo: resolveStorageUrl(personal.photo) ?? undefined,
    jobTitle:
      jobProfile.jobTitle === OTHER_JOB_TITLE
        ? jobProfile.otherJobTitle
        : (jobProfile.jobTitleLabel ?? ''),
    contact: {
      phone: contact.phone,
      email: contact.email,
      location: join([personal.cityLabel ?? '', personal.countryLabel ?? '']),
      linkedin: contact.linkedin.replace(/^https?:\/\/(www\.)?/, ''),
    },
    summary: values.summary.text,
    skills: values.skills.map((skill) => skill.label),
    experiences: toExperiences(values, labels, locale),
    publications: values.research.enabled
      ? values.research.items
          .filter((item) => item.title)
          .map((item, index) => ({
            id: `publication-${index}`,
            title: item.title,
            meta: join([item.countryLabel, item.year], ' · '),
            url: item.link || undefined,
          }))
      : [],
    conferences: values.conferences.enabled
      ? values.conferences.items
          .filter((item) => item.name)
          .map((item, index) => ({
            id: `conference-${index}`,
            title: item.name,
            meta: join(
              [formatConferenceLocation(item), formatDate(item.date)],
              ' · ',
            ),
          }))
      : [],
    highlights: [
      jobProfile.experienceLabel,
      jobProfile.specialty && labels.specialty(jobProfile.specialty),
      jobProfile.subspecialty && labels.subspecialty(jobProfile.subspecialty),
      jobProfile.hasLicense &&
        (jobProfile.licenseName.trim()
          ? labels.licensedAs(jobProfile.licenseName.trim())
          : labels.licensed),
      jobProfile.availableNow && labels.availableNow,
    ].filter((item): item is string => Boolean(item)),
    certifications: values.certificates
      .filter((item) => item.name)
      .map((item, index) => ({
        id: `certification-${index}`,
        title: item.name,
        issuer: item.organization,
        period: formatPeriod(item.startDate, item.endDate),
      })),
    educations: values.educations
      .filter((item) => item.degree || item.university)
      .map((item, index) => ({
        id: `education-${index}`,
        degree: item.degree,
        institution: join([item.university, item.countryLabel]),
        period: formatPeriod(item.startDate, item.endDate),
        gpa: item.gpa,
      })),
    languages: personal.languages
      .filter((item) => item.language)
      .map((item, index) => {
        const known = toLanguageLevel(item.proficiency);
        return {
          id: `language-${index}`,
          name: labels.languageName(item.language),
          level: item.proficiencyLabel || known?.level || item.proficiency,
          rating: known?.rating ?? 0,
        };
      }),
    additionalInfo: additionalInfo.filter((detail) => detail.value),
  };
}
