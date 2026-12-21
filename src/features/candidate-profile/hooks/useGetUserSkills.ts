import { getUserApiUrl } from '@/shared/lib/api-endpoints';
import { apiFetch } from '@/shared/lib/fetch-manager';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useLocale } from 'next-intl';
import type { CandidateProfileApiSkill } from '../types/profile.types';

type UserSkillsPage = {
  data: CandidateProfileApiSkill[];
  total?: number;
  next_page_url?: string | null;
};

export default function useGetUserSkills(
  search = '',
  job_title_id = '',
  token = '',
) {
  const locale = useLocale();
  const trimmedSearch = search.trim();

  const query = useInfiniteQuery({
    queryKey: ['user-skills', trimmedSearch, job_title_id],
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const params = new URLSearchParams();
      params.set('page', String(pageParam));
      params.set('pagination', 'on');
      params.set('limit_per_page', '10');

      if (job_title_id) params.set('job_title_id', job_title_id);
      if (trimmedSearch) params.set('search', trimmedSearch);

      const { ok, data, message } = await apiFetch<CandidateProfileApiSkill[]>(
        `${getUserApiUrl()}/user-skills?${params.toString()}`,
        { method: 'GET', locale, token },
      );

      if (!ok || !data) throw new Error(message || 'Failed to load skills.');

      // `apiFetch` types only `code`, `message` and `data`; the paginator
      // fields (`total`, `next_page_url`) sit next to `data` in the same body.
      return data as UserSkillsPage;
    },
    enabled: !!token,
    getNextPageParam: (lastPage) => {
      if (!lastPage?.next_page_url) return undefined;
      const url = new URL(lastPage.next_page_url);
      const page = Number(url.searchParams.get('page'));
      return Number.isNaN(page) ? undefined : page;
    },
  });

  const lastPage = query.data?.pages.at(-1);

  return {
    data: query.data?.pages.flatMap((page) => page.data) ?? [],
    total: lastPage?.total ?? 0,
    isLoading: query.isLoading,
    isError: query.isError,
    fetchNextPage: query.fetchNextPage,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
  };
}
