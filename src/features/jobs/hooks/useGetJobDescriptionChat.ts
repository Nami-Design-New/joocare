import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useLocale } from 'next-intl';
import { AI_JD_CHAT_QUERY_KEY } from '../constants';
import { getJobDescriptionChat } from '../services/ai-jd-builder-service';

export const aiJdChatQueryKey = (locale: string, jobId: number | string) => [
  AI_JD_CHAT_QUERY_KEY,
  locale,
  String(jobId),
];

// Saved AI JD Builder conversation of one job.
export function useGetJobDescriptionChat(jobId: number | string | null) {
  const locale = useLocale();
  const { data: session } = useSession();
  const token = session?.accessToken;

  return useQuery({
    queryKey: aiJdChatQueryKey(locale, jobId ?? ''),
    queryFn: () =>
      getJobDescriptionChat(jobId as number | string, {
        token: token ?? '',
        locale,
      }),
    enabled: Boolean(token) && jobId !== null,
  });
}
