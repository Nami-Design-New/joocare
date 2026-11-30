'use client';

import { useSession } from 'next-auth/react';
import useGetCandidateProfile from '@/features/candidate-profile/hooks/useGetCandidateProfile';

// Reads `cv_builder.has_cv` from the candidate profile (same query the header
// uses), so the CV endpoint is only requested when a built CV exists.
export function useHasBuiltCv() {
  const { data: session, status } = useSession();
  const profile = useGetCandidateProfile({ token: session?.accessToken ?? '' });
  const cvBuilder: unknown = profile.data?.cv_builder;
  const hasBuiltCv =
    typeof cvBuilder === 'object' &&
    cvBuilder !== null &&
    'has_cv' in cvBuilder &&
    cvBuilder.has_cv === true;

  return {
    hasBuiltCv,
    isLoading:
      status === 'loading' ||
      (Boolean(session?.accessToken) && profile.isPending),
  };
}
