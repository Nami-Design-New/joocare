'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { CV_MATCH_ATS_MODE } from '../constants';
import type {
  AtsMatchResult,
  AtsMatchStep,
  AtsMatchView,
} from '../types/cv-match-ats.types';
import { useAnalyzeCvAts } from './useAnalyzeCvAts';

// Page state of CV match with ATS: the current step, the profile CV analysis and the Coming Soon modal.
export function useAtsMatch(initialView: AtsMatchView, cvPath: string | null) {
  const t = useTranslations('candidatePage.cvMatchAts');
  const [step, setStep] = useState<AtsMatchStep>('intro');
  const [result, setResult] = useState<AtsMatchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [comingSoonOpen, setComingSoonOpen] = useState(
    initialView === 'coming-soon',
  );
  const { mutate: analyze } = useAnalyzeCvAts();

  const startAnalysis = () => {
    if (CV_MATCH_ATS_MODE === 'coming-soon') {
      setComingSoonOpen(true);
      return;
    }
    if (!cvPath) {
      setError(t('no-cv'));
      return;
    }

    setError(null);
    setStep('analyzing');
    analyze(cvPath, {
      onSuccess: (analysis) => {
        setResult(analysis);
        setStep('results');
      },
      onError: () => {
        setError(t('analysis-failed'));
        setStep('intro');
      },
    });
  };

  return {
    step,
    result,
    error,
    startAnalysis,
    comingSoonOpen,
    setComingSoonOpen,
  };
}
