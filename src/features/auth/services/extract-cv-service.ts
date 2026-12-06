import { apiFetch } from '@/shared/lib/fetch-manager';
import { getUserApiUrl } from '@/shared/lib/api-endpoints';
import type { ExtractedCvData } from '../types/extract-cv.types';

export const extractCvService = async (
  cvPath: string,
  locale: string,
): Promise<ExtractedCvData | null> => {
  const { ok, data, message } = await apiFetch<ExtractedCvData>(
    `${getUserApiUrl()}/extract-cv`,
    {
      method: 'POST',
      locale,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: cvPath }),
    },
  );

  if (!ok) throw new Error(message || 'Failed to extract CV data.');

  return data?.data ?? null;
};
