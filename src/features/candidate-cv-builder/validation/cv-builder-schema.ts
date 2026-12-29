import { z } from 'zod';
import { OTHER_JOB_TITLE } from '../constants/cv-builder-options';
import { RESPONSIBILITY_MAX_LENGTH } from '../constants';
import { getTodayIsoDate } from '../utils/today';
import { isValidGpa } from '@/shared/lib/gpa';
import { isMonthValue } from '@/shared/lib/month-value';
import { hasValidNationalPhoneLength } from '@/shared/lib/phone';

const URL_PATTERN = /^https?:\/\/\S+\.\S+$/;
export const MIN_AGE = 17;

// True when the birth date (`YYYY-MM-DD`) is at least MIN_AGE years before today.
function isOldEnough(value: string) {
  const birthDate = new Date(value);
  if (Number.isNaN(birthDate.getTime())) return false;

  const latestAllowed = new Date();
  latestAllowed.setFullYear(latestAllowed.getFullYear() - MIN_AGE);
  return birthDate <= latestAllowed;
}

// True for an empty date or a `YYYY-MM-DD` date up to today.
function isNotInFuture(value: string) {
  return !value || value <= getTodayIsoDate();
}

type CvBuilderSchemaMessages = {
  required: string;
  responsibilityMax: string;
  minAge: string;
  futureDate: string;
  invalidPhone: string;
  invalidEmail: string;
  invalidUrl: string;
  invalidGpa: string;
  skillsRequired: string;
};

// Required fields match the backend rules of each `cv/step-*` endpoint.

// One education entry (step 5 cards and the shared Add Education modal).
export function createCvEducationSchema(
  messages: Pick<CvBuilderSchemaMessages, 'required' | 'invalidGpa'>,
) {
  const required = z.string().trim().min(1, messages.required);
  // A malformed month counts as missing (the picker shows it as empty).
  const requiredMonth = required.refine(isMonthValue, messages.required);

  return z.object({
    degree: required,
    university: required,
    country: required,
    countryLabel: z.string().optional(),
    startDate: requiredMonth,
    endDate: z.string(),
    gpa: required.refine(isValidGpa, messages.invalidGpa),
  });
}

// One work-experience entry. In the wizard, its fields are only required when not a fresh graduate (see below).
export function createCvExperienceItemSchema() {
  return z.object({
    jobTitle: z.string(),
    jobTitleLabel: z.string().optional(),
    otherJobTitle: z.string(),
    organization: z.string(),
    employmentType: z.string(),
    employmentTypeLabel: z.string().optional(),
    startDate: z.string(),
    endDate: z.string(),
    currentlyWorking: z.boolean(),
    responsibilities: z.array(z.object({ value: z.string() })),
  });
}

// Experience added from the shared Add Experience modal: job title, organization and start date are required.
export function createCvExperienceModalSchema(
  messages: Pick<CvBuilderSchemaMessages, 'required' | 'responsibilityMax'>,
) {
  const required = z.string().trim().min(1, messages.required);
  // A malformed month counts as missing (the picker shows it as empty).
  const requiredMonth = required.refine(isMonthValue, messages.required);

  return createCvExperienceItemSchema()
    .extend({
      jobTitle: required,
      organization: required,
      startDate: requiredMonth,
      responsibilities: z.array(
        z.object({
          value: z
            .string()
            .max(RESPONSIBILITY_MAX_LENGTH, messages.responsibilityMax),
        }),
      ),
    })
    .superRefine((value, context) => {
      if (value.jobTitle === OTHER_JOB_TITLE && !value.otherJobTitle.trim()) {
        context.addIssue({
          code: 'custom',
          path: ['otherJobTitle'],
          message: messages.required,
        });
      }
    });
}

// One schema for the whole wizard; each step validates its own key (see CV_BUILDER_STEPS).
export function createCvBuilderSchema(messages: CvBuilderSchemaMessages) {
  const required = z.string().trim().min(1, messages.required);
  // A malformed month counts as missing (the picker shows it as empty).
  const requiredMonth = required.refine(isMonthValue, messages.required);
  const optional = z.string();
  const optionalUrl = z
    .string()
    .trim()
    .refine((value) => !value || URL_PATTERN.test(value), messages.invalidUrl);

  const requiredUrl = required.refine(
    (value) => URL_PATTERN.test(value),
    messages.invalidUrl,
  );
  // Adds a "required" issue for each empty field of an entry (used by the
  // sections that are only validated when switched on).
  const requireFields = <T extends Record<string, unknown>>(
    item: T,
    fields: (keyof T & string)[],
    path: (string | number)[],
    context: z.RefinementCtx,
  ) => {
    fields.forEach((field) => {
      const value = item[field];
      if (typeof value !== 'string' || !value.trim()) {
        context.addIssue({
          code: 'custom',
          path: [...path, field],
          message: messages.required,
        });
      }
    });
  };

  const language = z.object({
    language: required,
    proficiency: required,
    proficiencyLabel: z.string().optional(),
  });
  const education = createCvEducationSchema(messages);
  const certificate = z.object({
    name: required,
    organization: required,
    startDate: requiredMonth,
    endDate: optional,
  });
  const experienceItem = createCvExperienceItemSchema();
  const publication = z.object({
    title: optional,
    link: optionalUrl,
    country: optional,
    countryLabel: z.string().optional(),
    year: optional,
  });
  const conference = z.object({
    name: optional,
    country: optional,
    countryLabel: z.string().optional(),
    city: optional,
    cityLabel: z.string().optional(),
    date: optional.refine(isNotInFuture, messages.futureDate),
  });

  return z.object({
    personal: z.object({
      photo: optional,
      fullName: required,
      nationality: required,
      nationalityLabel: z.string().optional(),
      yearOfBirth: required.refine(isOldEnough, messages.minAge),
      maritalStatus: optional,
      maritalStatusLabel: z.string().optional(),
      country: required,
      countryLabel: z.string().optional(),
      city: required,
      cityLabel: z.string().optional(),
      languages: z.array(language),
    }),
    contact: z.object({
      email: required.pipe(z.email(messages.invalidEmail)),
      phone: required.refine(
        hasValidNationalPhoneLength,
        messages.invalidPhone,
      ),
      linkedin: optionalUrl,
    }),
    jobProfile: z
      .object({
        jobTitle: required,
        jobTitleLabel: z.string().optional(),
        yearsOfExperience: required,
        experienceLabel: z.string().optional(),
        specialty: required,
        subspecialty: optional,
        hasLicense: z.boolean(),
        licenseName: z.string(),
        availableNow: z.boolean(),
        otherJobTitle: z.string(),
      })
      .superRefine((value, context) => {
        if (value.jobTitle === OTHER_JOB_TITLE) {
          requireFields(value, ['otherJobTitle'], [], context);
        }
        if (value.hasLicense) {
          requireFields(value, ['licenseName'], [], context);
        }
      }),
    summary: z.object({ text: required }),
    educations: z.array(education),
    certificates: z.array(certificate),
    experience: z
      .object({
        freshGraduate: z.boolean(),
        profile: optional,
        items: z.array(experienceItem),
      })
      .superRefine((value, context) => {
        // Fresh graduates write a profile; everyone else needs work experience.
        if (value.freshGraduate) {
          requireFields(value, ['profile'], [], context);
          return;
        }
        value.items.forEach((item, index) => {
          requireFields(
            item,
            item.jobTitle === OTHER_JOB_TITLE
              ? ['jobTitle', 'organization', 'startDate', 'otherJobTitle']
              : ['jobTitle', 'organization', 'startDate'],
            ['items', index],
            context,
          );
          item.responsibilities.forEach((entry, entryIndex) => {
            if (entry.value.length <= RESPONSIBILITY_MAX_LENGTH) return;
            context.addIssue({
              code: 'custom',
              path: ['items', index, 'responsibilities', entryIndex, 'value'],
              message: messages.responsibilityMax,
            });
          });
          if (!item.responsibilities.some((entry) => entry.value.trim())) {
            context.addIssue({
              code: 'custom',
              path: ['items', index, 'responsibilities', 0, 'value'],
              message: messages.required,
            });
          }
        });
      }),
    skills: z
      .array(
        z.object({
          /** Skill id for chosen suggestions; a local key for custom skills. */
          id: z.string(),
          label: z.string(),
          /** Custom skill: sent as `skill_title` instead of `skill_id`. */
          isCustom: z.boolean().optional(),
        }),
      )
      .min(1, messages.skillsRequired),
    research: z
      .object({ enabled: z.boolean(), items: z.array(publication) })
      .superRefine((value, context) => {
        if (!value.enabled) return;
        value.items.forEach((item, index) => {
          requireFields(
            item,
            ['title', 'country', 'year'],
            ['items', index],
            context,
          );
          const link = requiredUrl.safeParse(item.link);
          if (!link.success) {
            context.addIssue({
              code: 'custom',
              path: ['items', index, 'link'],
              message: link.error.issues[0]?.message ?? messages.required,
            });
          }
        });
      }),
    conferences: z
      .object({ enabled: z.boolean(), items: z.array(conference) })
      .superRefine((value, context) => {
        if (!value.enabled) return;
        value.items.forEach((item, index) => {
          requireFields(
            item,
            ['name', 'country', 'city', 'date'],
            ['items', index],
            context,
          );
        });
      }),
  });
}
