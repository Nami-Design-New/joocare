'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { FOLLOWING_COMPANIES_QUERY_KEY } from '../constants';
import { toggleCompanyFollow } from '../services/company-follow-service';
import type {
  FollowedCompany,
  FollowPage,
} from '../types/company-follow.types';

function removeCompanyFromPage(
  page: FollowPage<FollowedCompany> | undefined,
  companyId: number,
) {
  if (!page?.items.some((company) => company.id === companyId)) return page;

  return {
    ...page,
    items: page.items.filter((company) => company.id !== companyId),
    total: Math.max(0, page.total - 1),
  };
}

type UseToggleFollowCompanyOptions = {
  companyId: number;
  initialIsFollowing: boolean;
  /** `null` when the API does not return the count. */
  initialFollowersCount?: number | null;
  onAuthRequired?: () => void;
  onFollowChange?: (isFollowing: boolean) => void;
};

export function useToggleFollowCompany({
  companyId,
  initialIsFollowing,
  initialFollowersCount = null,
  onAuthRequired,
  onFollowChange,
}: UseToggleFollowCompanyOptions) {
  const t = useTranslations('companyFollow');
  const locale = useLocale();
  const queryClient = useQueryClient();
  const { data: session, status } = useSession();
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [followersCount, setFollowersCount] = useState(initialFollowersCount);

  const mutation = useMutation({
    mutationFn: () =>
      toggleCompanyFollow(companyId, {
        token: session?.accessToken ?? '',
        locale,
      }),
    onMutate: () => ({ wasFollowing: isFollowing }),
    onSuccess: (nextIsFollowing, _variables, context) => {
      if (nextIsFollowing !== context?.wasFollowing) {
        setFollowersCount((count) =>
          count === null
            ? count
            : Math.max(0, count + (nextIsFollowing ? 1 : -1)),
        );
      }
      setIsFollowing(nextIsFollowing);
      onFollowChange?.(nextIsFollowing);
      toast.success(nextIsFollowing ? t('followed') : t('unfollowed'));

      // The followed-companies list stays cached between visits. On a change:
      // - an unfollowed company leaves the list on screen with no request;
      // - every list not on screen (other pages or searches, or all of them
      //   when following from a company profile) is dropped from the cache,
      //   so it loads fresh data the next time it opens.
      if (!nextIsFollowing) {
        queryClient.setQueriesData<FollowPage<FollowedCompany>>(
          { queryKey: [FOLLOWING_COMPANIES_QUERY_KEY], type: 'active' },
          (page) => removeCompanyFromPage(page, companyId),
        );
      }
      queryClient.removeQueries({
        queryKey: [FOLLOWING_COMPANIES_QUERY_KEY],
        type: 'inactive',
      });
    },
    onError: (error) => {
      toast.error(error.message || t('toggle-failed'));
    },
  });

  function toggleFollow() {
    if (mutation.isPending || status === 'loading') return;

    if (!session?.accessToken) {
      onAuthRequired?.();
      return;
    }

    mutation.mutate();
  }

  return {
    isFollowing,
    followersCount,
    toggleFollow,
    isPending: mutation.isPending,
    // Only candidates (and guests, who are asked to log in) can follow.
    canFollow: session?.authRole !== 'employer',
  };
}
