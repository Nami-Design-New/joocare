import { cva } from 'class-variance-authority';
import { cn } from '@/shared/lib/utils';
import type { CSSProperties } from 'react';
import {
  AI_ENGINE_CYCLE_SECONDS,
  type AiEngineStep as AiEngineStepData,
} from '../constants/ai-engine';

// Sizes use cqw of the 540px-wide diagram, so the whole engine scales with its container.
const stepVariants = cva(
  'absolute flex items-center gap-[1.48cqw] text-center',
  {
    variants: {
      side: {
        start: 'flex-row-reverse',
        end: '',
      },
      row: {
        outer: '',
        inner: '',
      },
    },
    compoundVariants: [
      { side: 'start', row: 'outer', className: 'end-[56.67%]' },
      { side: 'start', row: 'inner', className: 'end-[71.11%]' },
      { side: 'end', row: 'outer', className: 'start-[56.67%]' },
      { side: 'end', row: 'inner', className: 'start-[71.11%]' },
    ],
  },
);

type AiEngineStepProps = {
  step: AiEngineStepData;
  label: string;
};

export default function AiEngineStep({ step, label }: AiEngineStepProps) {
  const Icon = step.icon;
  // Negative delay so each step peaks the moment the meteor head reaches its angle.
  // The duration is set here too, so it always matches the meteor's turn.
  const highlightStyle: CSSProperties = {
    animationDuration: `${AI_ENGINE_CYCLE_SECONDS}s`,
    animationDelay: `${(step.angle / 360 - 1) * AI_ENGINE_CYCLE_SECONDS}s`,
  };

  return (
    <div
      className={cn(
        stepVariants({ side: step.side, row: step.row }),
        step.topClassName,
      )}
    >
      <span
        style={highlightStyle}
        className="flex size-[7.41cqw] shrink-0 items-center justify-center rounded-full border border-why-glow/25 bg-why-core/70 backdrop-blur-sm motion-safe:animate-ai-engine-step-icon"
      >
        <Icon strokeWidth={1.6} className="size-[3.7cqw] text-why-glow-soft" />
      </span>
      <span
        style={highlightStyle}
        className="text-[max(10px,2.59cqw)] leading-[1.29] whitespace-pre-line text-why-label motion-safe:animate-ai-engine-step-label"
      >
        {label}
      </span>
    </div>
  );
}
