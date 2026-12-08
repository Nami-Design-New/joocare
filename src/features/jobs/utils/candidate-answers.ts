import type {
  CandidateAnswerQuestion,
  CandidateAnswerResult,
} from '../types/candidate-answers.types';
import type { ApiApplicantScreeningQuestion } from '../types/job-candidates.types';

const QUESTION_TYPES: Record<string, CandidateAnswerQuestion['type']> = {
  yes_no: 'yes-no',
  single_choice: 'single',
  multi_choice: 'multi',
};

// Maps the job's screening questions of one applicant. Unknown types are
// shown as single choice so the question is never dropped.
export function mapApplicantScreeningQuestions(
  questions: ApiApplicantScreeningQuestion[] | undefined,
): CandidateAnswerQuestion[] {
  return (questions ?? []).map((question) => ({
    id: String(question.id),
    type: QUESTION_TYPES[question.type] ?? 'single',
    question: question.question,
    required: question.is_required,
    options: question.options.map((option) => ({
      id: String(option.id),
      text: option.answer,
    })),
    correctOptionIds: question.options
      .filter((option) => option.is_correct)
      .map((option) => String(option.id)),
    selectedOptionIds: (question.user_answer_ids ?? []).map(String),
  }));
}

// Skipped → missing; same picks as the correct answers → correct; anything else → wrong.
export function getAnswerResult(
  question: CandidateAnswerQuestion,
): CandidateAnswerResult {
  const { selectedOptionIds, correctOptionIds } = question;
  if (!selectedOptionIds.length) return 'missing';
  const isCorrect =
    selectedOptionIds.length === correctOptionIds.length &&
    selectedOptionIds.every((id) => correctOptionIds.includes(id));
  return isCorrect ? 'correct' : 'wrong';
}

export function countAnswerResults(questions: CandidateAnswerQuestion[]) {
  const counts: Record<CandidateAnswerResult, number> = {
    correct: 0,
    wrong: 0,
    missing: 0,
  };
  questions.forEach((question) => {
    counts[getAnswerResult(question)] += 1;
  });
  return counts;
}
