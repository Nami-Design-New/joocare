'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { FOLLOWING_COMPANIES_QUERY_KEY } from '../constants';
import { toggleCompanyFollow } from '../services/company-follow-service';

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
      void queryClient.invalidateQueries({
        queryKey: [FOLLOWING_COMPANIES_QUERY_KEY],
      });
      toast.success(nextIsFollowing ? t('followed') : t('unfollowed'));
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
