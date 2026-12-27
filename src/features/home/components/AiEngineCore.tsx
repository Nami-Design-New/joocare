'use client';

import { cn } from '@/shared/lib/utils';
import {
  AI_ENGINE_CELL_RADIUS,
  AI_ENGINE_CYCLE_SECONDS,
  AI_ENGINE_STATUS,
  AI_ENGINE_STEPS,
} from '../constants/ai-engine';
import { useAiEngineCore } from '../hooks/useAiEngineCore';

const ENGINE_LOGO = '/assets/joocare-logo-on-dark.png';
const STEP_ANGLES = AI_ENGINE_STEPS.map((step) => step.angle);

// The core is drawn in the 291 x 291 frame of the Figma design; the inner circle sits 33 units in.
const CORE_OFFSET = 33;
const CORE_RADIUS = 112.5;
const CENTER = 145.5;
const CELL_SCALE = CORE_RADIUS / AI_ENGINE_CELL_RADIUS;
const CELL_RADIUS = AI_ENGINE_CELL_RADIUS;

// 15° above the horizontal on the left, to the top of the core.
const METEOR_ARC = `M 36.83 116.38 A ${CORE_RADIUS} ${CORE_RADIUS} 0 0 1 ${CENTER} ${CORE_OFFSET}`;
// The lower half of the inner circle's edge, lit from below.
const BOWL_ARC = `M ${-CELL_RADIUS} 0 A ${CELL_RADIUS} ${CELL_RADIUS} 0 0 0 ${CELL_RADIUS} 0`;

type AiEngineCoreProps = {
  label: string;
  /** One status line per step, in the order of AI_ENGINE_STEPS. */
  statuses: string[];
  className?: string;
};

export default function AiEngineCore({
  label,
  statuses,
  className,
}: AiEngineCoreProps) {
  const { canvasRef, orbitRef, statusTextRef, statusDotRef, activeStep } =
    useAiEngineCore(STEP_ANGLES);

  return (
    <div aria-hidden="true" className={cn('relative', className)}>
      <svg viewBox="0 0 291 291" className="block w-full overflow-visible">
        <defs>
          <radialGradient
            id="ai-engine-cell-core"
            gradientUnits="userSpaceOnUse"
            cx="0"
            cy="-70"
            r="300"
          >
            <stop offset="0" stopColor="var(--color-why-cell-core)" />
            <stop offset="0.7" stopColor="var(--color-why-cell-core-mid)" />
            <stop offset="1" stopColor="var(--color-why-cell-core-edge)" />
          </radialGradient>
          <linearGradient
            id="ai-engine-cell-bowl"
            gradientUnits="userSpaceOnUse"
            x1={-CELL_RADIUS}
            y1="0"
            x2={CELL_RADIUS}
            y2="0"
          >
            <stop
              offset="0"
              stopColor="var(--color-why-cell-green-light)"
              stopOpacity="0"
            />
            <stop
              offset="0.5"
              stopColor="var(--color-why-cell-green-light)"
              stopOpacity="0.9"
            />
            <stop
              offset="1"
              stopColor="var(--color-why-cell-green-light)"
              stopOpacity="0"
            />
          </linearGradient>
          <linearGradient
            id="ai-engine-meteor"
            gradientUnits="userSpaceOnUse"
            x1="36.83"
            y1="116.38"
            x2={CENTER}
            y2={CORE_OFFSET}
          >
            <stop
              offset="0"
              stopColor="var(--color-why-glow)"
              stopOpacity="0"
            />
            <stop
              offset="0.55"
              stopColor="var(--color-why-glow)"
              stopOpacity="0.45"
            />
            <stop offset="1" stopColor="var(--color-why-label)" />
          </linearGradient>
          <filter
            id="ai-engine-head-glow"
            x="-500%"
            y="-500%"
            width="1100%"
            height="1100%"
          >
            <feDropShadow
              dx="0"
              dy="0"
              stdDeviation="3"
              style={{ floodColor: 'var(--color-why-glow)', floodOpacity: 0.9 }}
            />
            <feDropShadow
              dx="0"
              dy="0"
              stdDeviation="8"
              style={{ floodColor: 'var(--color-why-glow)', floodOpacity: 0.5 }}
            />
          </filter>
        </defs>

        <circle
          cx={CENTER}
          cy={CENTER}
          r="145"
          strokeDasharray="4.66 4.66"
          className="fill-none stroke-why-glow/20"
        />

        <g transform={`translate(${CENTER} ${CENTER}) scale(${CELL_SCALE})`}>
          <circle r={CELL_RADIUS} fill="url(#ai-engine-cell-core)" />
          <circle
            r={CELL_RADIUS}
            className="fill-none stroke-why-cell-mint/13"
          />
          <circle r="221" className="fill-none stroke-why-cell-mint/7" />
          <path
            d={BOWL_ARC}
            fill="none"
            stroke="url(#ai-engine-cell-bowl)"
            strokeWidth="10"
            opacity="0.16"
          />
          <path
            d={BOWL_ARC}
            fill="none"
            stroke="url(#ai-engine-cell-bowl)"
            strokeWidth="2"
          />

          <image
            href={ENGINE_LOGO}
            x="-100"
            y="-159"
            width="200"
            height="45.2"
          />
          <text
            x="3.4"
            y="-74"
            textAnchor="middle"
            className="fill-why-cell-green-light text-base font-medium tracking-[0.42em] uppercase rtl:tracking-normal"
          >
            {label}
          </text>

          <g ref={statusDotRef} className="fill-why-cell-green-light">
            <circle
              r="5.33"
              strokeWidth="1.35"
              className="fill-none stroke-why-cell-green-light"
            />
            <circle r="2.95" />
          </g>
          <text
            ref={statusTextRef}
            x={AI_ENGINE_STATUS.x}
            y={AI_ENGINE_STATUS.y}
            textAnchor="middle"
            className="fill-why-cell-ink/66 text-xl font-light tracking-[0.01em] rtl:tracking-normal"
          >
            {statuses[activeStep]}
          </text>
        </g>

        {/* Mirrored in RTL so the meteor meets the mirrored steps in the same order. */}
        <g
          style={{ transformOrigin: `${CENTER}px ${CENTER}px` }}
          className="rtl:[transform:scaleX(-1)]"
        >
          <g
            ref={orbitRef}
            style={{
              transformOrigin: `${CENTER}px ${CENTER}px`,
              animationDuration: `${AI_ENGINE_CYCLE_SECONDS}s`,
            }}
            className="motion-safe:animate-ai-engine-orbit"
          >
            <path
              d={METEOR_ARC}
              strokeWidth="2.5"
              strokeLinecap="round"
              stroke="url(#ai-engine-meteor)"
              fill="none"
            />
            <circle
              cx={CENTER}
              cy={CORE_OFFSET + 2}
              r="3"
              filter="url(#ai-engine-head-glow)"
              className="fill-why-label"
            />
          </g>
        </g>
      </svg>

      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute start-[11.34%] top-[11.34%] size-[77.32%] rounded-full"
      />
    </div>
  );
}
