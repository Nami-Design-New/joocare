import { getUserApiUrl } from '@/shared/lib/api-endpoints';
import { apiFetch } from '@/shared/lib/fetch-manager';
import type {
  ApiAtsAnalysis,
  AtsMatchResult,
} from '../types/cv-match-ats.types';

type RequestOptions = {
  locale: string;
  token: string;
};

// Sends a stored CV ("images/a.pdf") to the ATS analysis and returns its score and tips.
export async function analyzeCvAtsService(
  cvPath: string,
  { locale, token }: RequestOptions,
): Promise<AtsMatchResult> {
  const { ok, data, message } = await apiFetch<ApiAtsAnalysis>(
    `${getUserApiUrl()}/analyze-cv-ats`,
    {
      method: 'POST',
      locale,
      token,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: cvPath }),
    },
  );

  const analysis = data?.data;
  if (!ok || typeof analysis?.ats_score !== 'number') {
    throw new Error(message ?? '');
  }

  return {
    score: Math.min(100, Math.max(0, Math.round(analysis.ats_score))),
    points: analysis.optimization_points ?? [],
  };
}
