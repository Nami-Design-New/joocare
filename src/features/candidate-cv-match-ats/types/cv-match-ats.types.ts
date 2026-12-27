// Step of the CV analysis on the page.
export type AtsMatchStep = 'intro' | 'analyzing' | 'results';

// What the page shows first (`?state=coming-soon` opens the intro with the modal).
export type AtsMatchView = 'intro' | 'coming-soon';

// "live" runs the analysis; "coming-soon" opens the Coming Soon modal instead.
export type AtsMatchMode = 'live' | 'coming-soon';

export type AtsMatchResult = {
  /** ATS score, 0–100. */
  score: number;
  points: string[];
};

// `POST /analyze-cv-ats` response data.
export type ApiAtsAnalysis = {
  ats_score?: number | null;
  optimization_points?: string[] | null;
};
