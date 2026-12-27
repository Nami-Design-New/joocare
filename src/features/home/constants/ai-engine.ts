import {
  ClipboardCheck,
  FileText,
  Funnel,
  GraduationCap,
  RefreshCw,
  ShieldCheck,
  Trophy,
  UserCheck,
  type LucideIcon,
} from 'lucide-react';

export type AiEngineSide = 'start' | 'end';
export type AiEngineRow = 'outer' | 'inner';

export type AiEngineStep = {
  key: string;
  icon: LucideIcon;
  side: AiEngineSide;
  row: AiEngineRow;
  /** Clockwise angle from the top of the core to the icon, in LTR. */
  angle: number;
  /** Distance from the top of the diagram to the icon, in % of its height. */
  topClassName: string;
};

// Positions follow the Figma frame: the diagram is 540 x 626 and every icon is 40 x 40.
export const AI_ENGINE_STEPS: AiEngineStep[] = [
  {
    key: 'review-cvs',
    angle: 337.4,
    icon: FileText,
    side: 'start',
    row: 'outer',
    topClassName: 'top-[26.68%]',
  },
  {
    key: 'assess-qualifications',
    angle: 292.6,
    icon: GraduationCap,
    side: 'start',
    row: 'inner',
    topClassName: 'top-[39.14%]',
  },
  {
    key: 'verify-credentials',
    angle: 247.4,
    icon: ShieldCheck,
    side: 'start',
    row: 'inner',
    topClassName: 'top-[56.87%]',
  },
  {
    key: 'evaluate-assessments',
    angle: 202.4,
    icon: ClipboardCheck,
    side: 'start',
    row: 'outer',
    topClassName: 'top-[69.49%]',
  },
  {
    key: 'rank-candidates',
    angle: 22.6,
    icon: Trophy,
    side: 'end',
    row: 'outer',
    topClassName: 'top-[26.68%]',
  },
  {
    key: 'filter-candidates',
    angle: 67.4,
    icon: Funnel,
    side: 'end',
    row: 'inner',
    topClassName: 'top-[39.14%]',
  },
  {
    key: 'qualified-talent',
    angle: 112.6,
    icon: UserCheck,
    side: 'end',
    row: 'inner',
    topClassName: 'top-[56.87%]',
  },
  {
    key: 'repeat-screening',
    angle: 157.6,
    icon: RefreshCw,
    side: 'end',
    row: 'outer',
    topClassName: 'top-[69.49%]',
  },
];

// One turn of the meteor around the core. The components pass it to the orbit and step
// animations as their duration, so this value alone sets the engine's speed.
export const AI_ENGINE_CYCLE_SECONDS = 18;

export const AI_ENGINE_FOOTER_KEYS = ['1', '2', '3'] as const;

// The inner circle of the original engine is drawn in a box centred on 0, radius 230.
export const AI_ENGINE_CELL_RADIUS = 230;

// The dot cell's own motions repeat every 20 seconds, as in the original engine.
export const AI_ENGINE_CELL_LOOP_SECONDS = 20;

// The status line under the AI ENGINE label, in cell coordinates.
export const AI_ENGINE_STATUS = {
  x: 6,
  y: -38,
  dotY: -45,
  dotGap: 13.75,
  dotScale: 1.25,
} as const;
