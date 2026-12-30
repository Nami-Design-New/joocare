import { z } from 'zod';

const progressSchema = z.object({
  answered: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
});

// The API only always returns the flags, dates and `assessment`; the optional
// fields depend on the attempt, so a missing one must not fail the page.
export const assessmentDetailsSchema = z.object({
  is_expired: z.boolean(),
  is_taken_before: z.boolean(),
  is_paused: z.boolean().default(false),
  email_sent_at: z.string().nullish(),
  expires_at: z.string().nullish(),
  status: z.string().nullish(),
  status_label: z.string().nullish(),
  can_start: z.boolean().default(true),
  progress: progressSchema.nullish(),
  submitted_at: z.string().nullish(),
  remaining_seconds: z.number().nullish(),
  time_taken_seconds: z.number().nonnegative().nullish(),
  score: z.number().nullish(),
  company: z.object({ name: z.string() }).nullish(),
  assessment: z.object({
    id: z.number().int().positive(),
    name: z.string(),
    description: z.string().nullable(),
    passing_score: z.number(),
    time_limit: z.number().positive(),
    is_active: z.boolean(),
  }),
});

const questionSchema = z.object({
  id: z.number().int().positive(),
  type: z.enum(['yes_no', 'single_choice', 'multi_choice']),
  question: z.string(),
  has_file: z.boolean(),
  answers: z
    .array(
      z.object({
        id: z.number().int().positive(),
        answer: z.string(),
      }),
    )
    .min(2),
  files: z.array(z.object({ id: z.number(), file: z.url() })).default([]),
});

export const assessmentAttemptSchema = z
  .object({
    is_submitted: z.boolean(),
    next_question: questionSchema.nullish(),
    is_last_question: z.boolean().optional(),
    progress: progressSchema.nullish(),
    remaining_seconds: z.number().nullish(),
  })
  .refine((value) => value.is_submitted || Boolean(value.next_question));

export const assessmentAnswerSchema = z.object({
  question_id: z.number().int().positive(),
  answer_ids: z.array(z.number().int().positive()).min(1),
});
