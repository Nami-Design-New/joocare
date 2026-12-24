import { getCompanyApiUrl } from '@/shared/lib/api-endpoints';
import { apiFetch, type ApiFetchResponse } from '@/shared/lib/fetch-manager';
import {
  AI_MATCH_LICENSE_PARAMS,
  AI_TALENT_MATCH_PAGE_SIZE,
  CANDIDATE_AVATAR_FALLBACK,
} from '../constants';
import type {
  AiTalentMatchFilters,
  AiTalentMatchPage,
  ApiAiMatchCandidate,
} from '../types/job-candidates.types';
import type { TalentCandidate } from '@/features/company-talent-database/types/talent-database.types';

type GetAiTalentMatchParams = {
  jobId: number;
  page: number;
  filters: AiTalentMatchFilters;
  token: string;
  locale: string;
};

// Laravel page: rows in `data`, paging fields beside it.
type AiMatchResponse = ApiFetchResponse<ApiAiMatchCandidate[]> & {
  total?: number;
  per_page?: number;
};

function isKnownKey<T extends object>(
  map: T,
  key: string,
): key is Extract<keyof T, string> {
  return Object.prototype.hasOwnProperty.call(map, key);
}

export async function getAiTalentMatch({
  jobId,
  page,
  filters,
  token,
  locale,
}: GetAiTalentMatchParams): Promise<AiTalentMatchPage> {
  const params = new URLSearchParams({
    pagination: 'on',
    limit_per_page: String(AI_TALENT_MATCH_PAGE_SIZE),
    page: String(page),
  });
  const search = filters.search.trim();
  if (search) params.set('search', search);
  if (isKnownKey(AI_MATCH_LICENSE_PARAMS, filters.license)) {
    params.set('license_status', AI_MATCH_LICENSE_PARAMS[filters.license]);
  }
  if (filters.country) params.set('country_id', filters.country);

  const { ok, data, message } = await apiFetch<ApiAiMatchCandidate[]>(
    `${getCompanyApiUrl()}/jobs/${jobId}/applicants/ai-match?${params.toString()}`,
    { method: 'GET', token, locale },
  );
  // The tab falls back to its translated error when the API sends no message.
  if (!ok || !data) throw new Error(message ?? '');

  const pageData: AiMatchResponse = data;
  return {
    candidates: (pageData.data ?? []).map(mapAiMatchCandidate),
    total: pageData.total ?? 0,
    perPage: pageData.per_page ?? AI_TALENT_MATCH_PAGE_SIZE,
  };
}

// `id` is the user id, which the profile page, chat and pin use.
function mapAiMatchCandidate(candidate: ApiAiMatchCandidate): TalentCandidate {
  const { user } = candidate;

  return {
    id: String(user.id),
    name: user.name,
    email: user.email ?? '',
    phone: [user.phone_code, user.phone].filter(Boolean).join(' '),
    image: user.image || CANDIDATE_AVATAR_FALLBACK,
    nationality: user.nationality,
    score: candidate.ai_score ?? null,
    cv: candidate.cv,
    isPinned: user.is_pinned,
  };
}
