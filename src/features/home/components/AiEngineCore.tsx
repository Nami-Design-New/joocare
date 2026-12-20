import { AI_ENGINE_SPARKS, AI_ENGINE_WAVE_LINES } from '../constants/ai-engine';

const ENGINE_LOGO = '/assets/joocare-logo-on-dark.png';

// The core is drawn in the 291 x 291 frame of the Figma design; the inner circle sits 33 units in.
const CORE_OFFSET = 33;
const CORE_RADIUS = 112.5;
const CENTER = 145.5;

// 15° above the horizontal on the left, to the top of the core.
const METEOR_ARC = `M 36.83 116.38 A ${CORE_RADIUS} ${CORE_RADIUS} 0 0 1 ${CENTER} ${CORE_OFFSET}`;

type AiEngineCoreProps = {
  label: string;
  className?: string;
};

export default function AiEngineCore({ label, className }: AiEngineCoreProps) {
  const [firstWave, ...dottedWaves] = AI_ENGINE_WAVE_LINES;

  return (
    <svg viewBox="0 0 291 291" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id="ai-engine-core-fill" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="var(--color-why-core)" />
          <stop offset="1" stopColor="var(--color-why-core-edge)" />
        </radialGradient>
        <linearGradient id="ai-engine-wave-glow" x1="0" y1="0" x2="0" y2="1">
          <stop
            offset="0"
            stopColor="var(--color-why-glow)"
            stopOpacity="0.16"
          />
          <stop offset="1" stopColor="var(--color-why-glow)" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id="ai-engine-meteor"
          gradientUnits="userSpaceOnUse"
          x1="36.83"
          y1="116.38"
          x2={CENTER}
          y2={CORE_OFFSET}
        >
          <stop offset="0" stopColor="var(--color-why-glow)" stopOpacity="0" />
          <stop
            offset="0.55"
            stopColor="var(--color-why-glow)"
            stopOpacity="0.45"
          />
          <stop offset="1" stopColor="var(--color-why-label)" />
        </linearGradient>
        <filter
          id="ai-engine-core-glow"
          x="-30%"
          y="-30%"
          width="160%"
          height="160%"
        >
          <feDropShadow
            dx="0"
            dy="0"
            stdDeviation="17"
            style={{ floodColor: 'var(--color-why-glow)', floodOpacity: 0.18 }}
          />
        </filter>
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
        <clipPath id="ai-engine-core-clip">
          <circle cx={CORE_RADIUS} cy={CORE_RADIUS} r={CORE_RADIUS} />
        </clipPath>
      </defs>

      <circle
        cx={CENTER}
        cy={CENTER}
        r="145"
        strokeDasharray="4.66 4.66"
        className="fill-none stroke-why-glow/20"
      />

      <circle
        cx={CENTER}
        cy={CENTER}
        r={CORE_RADIUS}
        fill="url(#ai-engine-core-fill)"
        filter="url(#ai-engine-core-glow)"
      />

      <g
        transform={`translate(${CORE_OFFSET} ${CORE_OFFSET})`}
        clipPath="url(#ai-engine-core-clip)"
      >
        <polygon
          points={`${firstWave} 228,225 0,225`}
          fill="url(#ai-engine-wave-glow)"
        />
        <polyline
          points={firstWave}
          strokeWidth="1.2"
          className="fill-none stroke-why-glow/85"
        />
        {dottedWaves.map((points, index) => (
          <polyline
            key={points}
            points={points}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeDasharray={`0.01 ${3.9 + index * 0.15}`}
            strokeOpacity={0.78 - index * 0.069}
            className="fill-none stroke-why-glow"
          />
        ))}
      </g>

      <circle
        cx={CENTER}
        cy={CENTER}
        r={CORE_RADIUS - 0.5}
        className="fill-none stroke-white/8"
      />

      <image
        href={ENGINE_LOGO}
        x="74"
        y="84.4"
        width="143"
        height="32.3"
        preserveAspectRatio="xMidYMid meet"
      />
      <text
        x={CENTER}
        y="136"
        textAnchor="middle"
        dominantBaseline="middle"
        className="fill-why-label/82 text-[18.6px] font-semibold tracking-[0.12em] uppercase rtl:text-[15px] rtl:tracking-normal"
      >
        {label}
      </text>

      {/* Mirrored in RTL so the meteor meets the mirrored steps in the same order. */}
      <g
        style={{ transformOrigin: `${CENTER}px ${CENTER}px` }}
        className="rtl:[transform:scaleX(-1)]"
      >
        <g
          style={{ transformOrigin: `${CENTER}px ${CENTER}px` }}
          className="motion-safe:animate-ai-engine-orbit"
        >
          <path
            d={METEOR_ARC}
            strokeWidth="2.5"
            strokeLinecap="round"
            stroke="url(#ai-engine-meteor)"
            fill="none"
          />
          {AI_ENGINE_SPARKS.map(([x, y, r], index) => (
            <circle
              key={`${x}-${y}`}
              cx={x + CORE_OFFSET}
              cy={y + CORE_OFFSET}
              r={r}
              fillOpacity={0.9 - index * 0.07}
              className="fill-why-glow"
            />
          ))}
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
  );
}
