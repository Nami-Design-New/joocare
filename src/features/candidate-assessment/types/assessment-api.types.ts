import type { z } from 'zod';
import type {
  assessmentDetailsSchema,
  assessmentAttemptSchema,
  assessmentAnswerSchema,
} from '../validation/candidate-assessment-schema';

/** When the running attempt ends (ms timestamp); null when it isn't timed. */
type AttemptDeadline = { deadline: number | null };

export type AssessmentDetails = z.infer<typeof assessmentDetailsSchema> &
  AttemptDeadline;
export type AssessmentAttempt = z.infer<typeof assessmentAttemptSchema> &
  AttemptDeadline;
export type AssessmentAnswer = z.infer<typeof assessmentAnswerSchema>;
export type AssessmentRequestOptions = { token: string; locale: string };
