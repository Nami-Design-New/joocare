import { cva } from 'class-variance-authority';
import { cn } from '@/shared/lib/utils';
import type { AiEngineStep as AiEngineStepData } from '../constants/ai-engine';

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

  return (
    <div
      className={cn(
        stepVariants({ side: step.side, row: step.row }),
        step.topClassName,
      )}
    >
      <span className="flex size-[7.41cqw] shrink-0 items-center justify-center rounded-full border border-why-glow/25 bg-why-core/70 backdrop-blur-sm">
        <Icon strokeWidth={1.6} className="size-[3.7cqw] text-why-glow-soft" />
      </span>
      <span className="text-[max(10px,2.59cqw)] leading-[1.29] whitespace-pre-line text-why-label">
        {label}
      </span>
    </div>
  );
}
