export type JobStepOnePayload = {
  job_title_id?: number;
  professional_license: string;
  min_salary?: number;
  max_salary?: number;
  currency_id?: number;
  salary_type_id?: number;
  category_id?: number;
  category_title?: string;
  specialty_title: string;
  employment_type_id: number;
  role_category_id: number;
  seniority_level_id?: number;
  country_id: number;
  city_id: number;
  experience_id?: number;
  experience_title?: string;
  mandatory_certifications: Array<number | string>;
  education_levels: number[];
  availability_id?: number;
  availability_title?: string;
  has_salary: 0 | 1;
  title?: string;
  assessment_id?: number | string | null;
};

export type JobStepTwoPayload = {
  description: string;
  skills: number[];
  questions: ScreeningQuestion[];
};

export type ScreeningQuestionOption = { id: string; text: string };

export type ScreeningQuestion = {
  id: string;
  source: 'template' | 'custom';
  templateId?: string;
  type: 'single' | 'multi' | 'yes-no';
  question: string;
  mark: number;
  options: ScreeningQuestionOption[];
  correctOptionIds: string[];
  required: boolean;
};

export type JobStepThreePayload = {
  status: 'draft' | 'open';
};

export type AiChatAttachment = {
  id: string;
  name: string;
  // Only known for files picked in this session.
  size?: number;
  kind: 'image' | 'file';
  url?: string;
};

export type AiChatMessage = {
  id: string;
  author: 'user' | 'assistant';
  sentAt: string;
  text: string;
  attachments?: AiChatAttachment[];
  // Assistant reply: the generated job description (HTML) with an Apply action.
  html?: string;
};

export type AiJdChatApiMessage = {
  id: number;
  role: 'user' | 'assistant';
  content: string | null;
  file_path: string | null;
  created_at: string | null;
};

export type AiJdChatApiData = {
  job_id: number;
  messages: AiJdChatApiMessage[];
};

export type AiJdGenerateApiData = {
  job_id: number;
  html: string;
};

export type GenerateJobDescriptionPayload = {
  jobId: number | string;
  /** Left out when the builder opens: the API then works from the job alone. */
  input?: string;
  file?: string;
};
