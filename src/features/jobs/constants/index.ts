
export const ALL_RECRUITERS_VALUE = 'all';
export const ALL_STATUSES_VALUE = 'all';
export const DEFAULT_JOB_STATUS = 'open';
export const OTHER_OPTION_VALUE = '__other__';

export const JOB_SEARCH_DEBOUNCE_MS = 400;

export const JOB_CANDIDATES_TABS = ['pipeline', 'ai-match'] as const;
export const AI_MATCH_TAB = 'ai-match';

export const JOB_CANDIDATES_PAGE_SIZE = 10;
export const AI_TALENT_MATCH_PAGE_SIZE = 10;

export const CANDIDATE_AVATAR_FALLBACK =
  '/assets/company-projects/candidate-avatar.png';

// Chat isn't built yet; this is the route it will live on.
export const COMPANY_INBOX_PATH = '/company/inbox';

// Pipeline filters use the applications API query names, so the URL maps 1:1 to the request.
export const PIPELINE_FILTER_KEYS = [
  'name',
  'email',
  'country_id',
  'nationality_id',
  'medical_license',
  'recruiter_id',
  'only_pinned',
  'min_ai_score',
  'max_ai_score',
  'assessment_status',
  'assessment_id',
  'min_score_percent',
  'max_score_percent',
] as const;

// Display names for id-based filters, kept in the URL for the filter chips only.
export const PIPELINE_FILTER_LABEL_KEYS = {
  country_id: 'country_label',
  nationality_id: 'nationality_label',
  recruiter_id: 'recruiter_label',
  assessment_id: 'assessment_label',
} as const;

export const STARRED_FILTER_VALUE = '1';

export const MEDICAL_LICENSE_VALUES = [
  'with_medical_license',
  'without_medical_license',
] as const;

// The applications API takes one of these per request.
export const ASSESSMENT_STATUS_FILTERS = [
  'passed',
  'failed',
  'absent',
  'pending',
  'under_review',
] as const;

export const AI_MATCH_LICENSES = ['valid', 'none'] as const;
// Value the ai-match endpoint accepts for each license option.
export const AI_MATCH_LICENSE_PARAMS = { valid: 'yes', none: 'no' } as const;
export const AI_MATCH_QUERY_KEY = 'ai-talent-match';

// Recommended skills shown per "show more" click (matches the Figma row count).
export const RECOMMENDED_SKILLS_STEP = 11;

// Illustrations exported from the Figma job-status / post-job modals.
export const JOB_STATUS_MODAL_IMAGES = {
  pause: '/assets/jobs/pause-applications.png',
  resume: '/assets/jobs/resume-applications.png',
  close: '/assets/jobs/close-position.png',
  closed: '/assets/jobs/close-position.png',
  resumed: '/assets/jobs/applications-resumed.png',
  saved: '/assets/jobs/job-published.png',
  published: '/assets/jobs/job-published.png',
  aiJdBuilder: '/assets/jobs/ai-jd-builder.png',
} as const;

// Screening question builder (Figma handoff 12795:114262).
export const SCREENING_OPTION_LIMITS = { min: 2, max: 5, initial: 3 } as const;
export const MAX_SCREENING_QUESTIONS = 10;
export const YES_NO_OPTION_IDS: readonly string[] = ['yes', 'no'];
export const SCREENING_QUESTION_TYPES = ['single', 'multi', 'yes-no'] as const;
export const TEMPLATES_PREVIEW_COUNT = 11;
export const QUESTION_TEMPLATE_HINTS_QUERY_KEY = 'question-template-hints';
export const QUESTION_TEMPLATE_QUERY_KEY = 'question-template';

// "panel" = AI JD Builder chat (Figma 10086:87585); "coming-soon" = modal (11531:110531).
export const AI_JD_BUILDER_MODE: 'panel' | 'coming-soon' = 'panel';
export const AI_CHAT_ACCEPTED_EXTENSIONS = ['pdf', 'docx'];
export const AI_CHAT_ACCEPTED_FILES = '.pdf,.docx';
export const AI_CHAT_MIN_MESSAGE_LENGTH = 10;

export const AI_JD_CHAT_QUERY_KEY = 'job-description-chat';
export const AI_CHAT_IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'gif', 'webp'];

export const APPLY_STEP_KEYS = ['questions', 'cv'] as const;
export const APPLY_CV_ACCEPTED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
export const CANDIDATE_CV_PROFILE_QUERY_KEY = 'candidate-cv-profile';
export const CANDIDATE_PROFILE_HREF = '/candidate/profile';
export const CANDIDATE_APPLICATIONS_HREF = '/candidate/applications';
export const JOBS_HREF = '/jobs';

// Prompt sent to the AI when the user attaches a file without typing anything.
export const AI_JD_DEFAULT_PROMPT = 'Generate a professional job description';
