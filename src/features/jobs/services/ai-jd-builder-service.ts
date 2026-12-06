import { apiFetch } from '@/shared/lib/fetch-manager';
import { getCompanyApiUrl } from '@/shared/lib/api-endpoints';
import { getFileNameFromUrl } from '@/shared/lib/file-name';
import { resolveStorageUrl } from '@/shared/lib/storage-url';
import { AI_CHAT_IMAGE_EXTENSIONS } from '../constants';
import type {
  AiChatAttachment,
  AiChatMessage,
  AiJdChatApiData,
  AiJdChatApiMessage,
  AiJdGenerateApiData,
  GenerateJobDescriptionPayload,
} from '../types/job-steps.types';

type RequestOptions = { token: string; locale: string };

function mapAttachment(
  message: AiJdChatApiMessage,
): AiChatAttachment | undefined {
  if (!message.file_path) return undefined;

  const name = getFileNameFromUrl(message.file_path);
  const extension = name.split('.').pop()?.toLowerCase() ?? '';

  return {
    id: `${message.id}-file`,
    name,
    kind: AI_CHAT_IMAGE_EXTENSIONS.includes(extension) ? 'image' : 'file',
    url: resolveStorageUrl(message.file_path) ?? undefined,
  };
}

// The API sends relative times ("just now"), so those fall back to now.
function mapSentAt(createdAt: string | null) {
  const date = createdAt ? new Date(createdAt) : new Date();
  return (Number.isNaN(date.getTime()) ? new Date() : date).toISOString();
}

function mapMessage(message: AiJdChatApiMessage): AiChatMessage {
  const isAssistant = message.role === 'assistant';
  const attachment = mapAttachment(message);

  return {
    id: String(message.id),
    author: message.role,
    sentAt: mapSentAt(message.created_at),
    text: isAssistant ? '' : (message.content ?? ''),
    html: isAssistant ? (message.content ?? '') : undefined,
    attachments: attachment ? [attachment] : undefined,
  };
}

export async function getJobDescriptionChat(
  jobId: number | string,
  { token, locale }: RequestOptions,
): Promise<AiChatMessage[]> {
  const { ok, data, message } = await apiFetch<AiJdChatApiData>(
    `${getCompanyApiUrl()}/jobs/${jobId}/description-chat`,
    { token, locale },
  );

  if (!ok) throw new Error(message || 'Failed to load the AI chat.');

  return (data?.data?.messages ?? []).map(mapMessage);
}

export async function generateJobDescription(
  { jobId, input, file }: GenerateJobDescriptionPayload,
  { token, locale }: RequestOptions,
): Promise<string> {
  const { ok, data, message } = await apiFetch<AiJdGenerateApiData>(
    `${getCompanyApiUrl()}/generate-job-description`,
    {
      method: 'POST',
      token,
      locale,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ job_id: Number(jobId), input, file }),
    },
  );

  if (!ok) throw new Error(message || 'Failed to generate the description.');

  return data?.data?.html ?? '';
}
