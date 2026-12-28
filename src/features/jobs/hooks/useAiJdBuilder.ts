'use client';

import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useFormContext } from 'react-hook-form';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useUploadImage } from '@/shared/hooks/useUploadImage';
import {
  AI_CHAT_ACCEPTED_EXTENSIONS,
  AI_CHAT_MIN_MESSAGE_LENGTH,
  AI_JD_DEFAULT_PROMPT,
} from '../constants';
import type { AiChatAttachment, AiChatMessage } from '../types/job-steps.types';
import type { JobFormData } from '../validation/job-post-schema';
import { useGenerateJobDescription } from './useGenerateJobDescription';
import {
  aiJdChatQueryKey,
  useGetJobDescriptionChat,
} from './useGetJobDescriptionChat';

type PendingFile = { file: File; attachment: AiChatAttachment };
type OpeningStatus = 'requested' | 'unavailable';

// Lives outside the panel (which unmounts on close) so each job sends the
// opening request once per language and page load, and reopening keeps its result.
const openingStatusByJob = new Map<string, OpeningStatus>();

// AI JD Builder chat of one job: saved history + generating a new description.
export function useAiJdBuilder(jobId: number | string | null) {
  const t = useTranslations('companyPage.postJob.aiBuilder');
  const locale = useLocale();
  const queryClient = useQueryClient();
  const { setValue } = useFormContext<JobFormData>();
  const history = useGetJobDescriptionChat(jobId);
  const { mutateAsync: uploadFile, isPending: isUploading } = useUploadImage();
  const { mutateAsync: generate, isPending: isGenerating } =
    useGenerateJobDescription();
  const [draft, setDraftValue] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const jobKey = jobId === null ? null : `${locale}:${jobId}`;
  const [aiUnavailable, setAiUnavailableState] = useState(
    () => jobKey !== null && openingStatusByJob.get(jobKey) === 'unavailable',
  );
  const objectUrls = useRef<string[]>([]);

  const setAiUnavailable = (unavailable: boolean) => {
    setAiUnavailableState(unavailable);
    if (jobKey !== null && openingStatusByJob.has(jobKey)) {
      openingStatusByJob.set(jobKey, unavailable ? 'unavailable' : 'requested');
    }
  };

  useEffect(() => {
    const urls = objectUrls.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const updateMessages = (
    update: (messages: AiChatMessage[]) => AiChatMessage[],
  ) => {
    if (jobId === null) return;
    queryClient.setQueryData<AiChatMessage[]>(
      aiJdChatQueryKey(locale, jobId),
      (current) => update(current ?? []),
    );
  };

  // The API takes one file per message, so a new pick replaces the old one.
  const attach = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
    if (!AI_CHAT_ACCEPTED_EXTENSIONS.includes(extension)) {
      setInputError(t('invalid-file-type'));
      return;
    }
    setInputError(null);
    const url = URL.createObjectURL(file);
    objectUrls.current.push(url);
    setPendingFiles([
      {
        file,
        attachment: {
          id: crypto.randomUUID(),
          name: file.name,
          size: file.size,
          kind: file.type.startsWith('image/') ? 'image' : 'file',
          url,
        },
      },
    ]);
  };

  const upload = async (file: File) => {
    const response = await uploadFile(file);
    const path = response.data?.data?.image;
    if (typeof path !== 'string' || !path) throw new Error(t('upload-failed'));
    return path;
  };

  const isBusy = isUploading || isGenerating;
  const canSend = jobId !== null && history.isSuccess && !isBusy;

  const appendAssistantMessage = (html: string) =>
    updateMessages((messages) => [
      ...messages,
      {
        id: crypto.randomUUID(),
        author: 'assistant',
        sentAt: new Date().toISOString(),
        text: '',
        html,
      },
    ]);

  // Opening the builder sends only the job id; any non-200 marks the AI as unavailable.
  const isHistoryReady = history.isSuccess;
  useEffect(() => {
    if (jobId === null || jobKey === null || !isHistoryReady) return;
    const status = openingStatusByJob.get(jobKey);
    if (status) {
      setAiUnavailableState(status === 'unavailable');
      return;
    }
    openingStatusByJob.set(jobKey, 'requested');
    generate({ jobId })
      .then((html) => {
        setAiUnavailable(false);
        if (html) appendAssistantMessage(html);
      })
      .catch(() => setAiUnavailable(true));
    // Runs once per job and language (guarded by the map); the helpers are recreated each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobKey, isHistoryReady]);

  const send = async () => {
    const text = draft.trim();
    const entry = pendingFiles[0];
    if ((!text && !entry) || !canSend) return;
    if (text && text.length < AI_CHAT_MIN_MESSAGE_LENGTH) {
      setInputError(t('message-too-short'));
      return;
    }
    setInputError(null);

    const userMessage: AiChatMessage = {
      id: crypto.randomUUID(),
      author: 'user',
      sentAt: new Date().toISOString(),
      text,
      attachments: entry ? [entry.attachment] : undefined,
    };
    updateMessages((messages) => [...messages, userMessage]);
    setDraftValue('');
    setPendingFiles([]);

    // Puts the message back in the input so the user can send it again.
    const restore = () => {
      updateMessages((messages) =>
        messages.filter((message) => message.id !== userMessage.id),
      );
      setDraftValue(text);
      setPendingFiles(entry ? [entry] : []);
    };

    let file: string | undefined;
    try {
      file = entry ? await upload(entry.file) : undefined;
    } catch (error) {
      restore();
      toast.error(
        error instanceof Error && error.message
          ? error.message
          : t('send-failed'),
      );
      return;
    }

    let html: string;
    try {
      html = await generate({
        jobId,
        input: text || AI_JD_DEFAULT_PROMPT,
        file,
      });
    } catch {
      // Any failed generate-job-description call means the AI service is not available;
      // shown above the input, and cleared once the user edits the message.
      restore();
      setInputError(t('ai-unavailable'));
      return;
    }

    setAiUnavailable(false);
    appendAssistantMessage(html);
  };

  return {
    messages: history.data ?? [],
    isLoadingHistory: history.isLoading,
    historyError: history.isError,
    retryHistory: () => void history.refetch(),
    aiUnavailable,
    isSending: isBusy,
    canSend,
    draft,
    setDraft: (value: string) => {
      setDraftValue(value);
      setInputError(null);
    },
    inputError,
    pending: pendingFiles.map((item) => item.attachment),
    attach,
    removePending: (id: string) =>
      setPendingFiles((current) =>
        current.filter((item) => item.attachment.id !== id),
      ),
    send,
    edit: (message: AiChatMessage) => setDraftValue(message.text),
    copy: async (message: AiChatMessage) => {
      try {
        await navigator.clipboard.writeText(message.text);
        toast.success(t('copied-toast'));
      } catch {
        toast.error(t('copy-failed'));
      }
    },
    // Replaces the job description with the generated one.
    apply: (html: string) => {
      setValue('description', html, {
        shouldDirty: true,
        shouldValidate: true,
      });
      toast.success(t('applied-toast'));
    },
  };
}

export type AiJdBuilderState = ReturnType<typeof useAiJdBuilder>;
