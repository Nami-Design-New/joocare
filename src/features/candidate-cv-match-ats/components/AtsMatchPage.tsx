'use client';

import { useAtsMatch } from '../hooks/useAtsMatch';
import type { AtsMatchView } from '../types/cv-match-ats.types';
import AtsAnalyzing from './AtsAnalyzing';
import AtsComingSoonModal from './coming-soon/AtsComingSoonModal';
import AtsIntroCard from './intro/AtsIntroCard';
import AtsResultCard from './results/AtsResultCard';
import OptimizationPoints from './results/OptimizationPoints';

type AtsMatchPageProps = {
  initialView: AtsMatchView;
  /** Stored path of the candidate's profile CV ("images/a.pdf"), null when there is none. */
  profileCvPath: string | null;
  /** File name of the candidate's profile CV (empty when there is none). */
  profileCvName: string;
};

// "CV match with ATS": intro → analyzing → results of the profile CV.
export default function AtsMatchPage({
  initialView,
  profileCvPath,
  profileCvName,
}: AtsMatchPageProps) {
  const ats = useAtsMatch(initialView, profileCvPath);

  return (
    <>
      {ats.step === 'intro' && (
        <AtsIntroCard onAnalyze={ats.startAnalysis} error={ats.error} />
      )}
      {ats.step === 'analyzing' && <AtsAnalyzing />}
      {ats.step === 'results' && ats.result && (
        <div className="flex flex-col gap-6">
          <AtsResultCard fileName={profileCvName} score={ats.result.score} />
          <OptimizationPoints points={ats.result.points} />
        </div>
      )}
      <AtsComingSoonModal
        open={ats.comingSoonOpen}
        onOpenChange={ats.setComingSoonOpen}
      />
    </>
  );
}
