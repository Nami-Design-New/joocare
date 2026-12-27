import { ArrowRight, Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Fragment } from 'react';
import { cn } from '@/shared/lib/utils';
import { AI_ENGINE_FOOTER_KEYS, AI_ENGINE_STEPS } from '../constants/ai-engine';
import AiEngineCore from './AiEngineCore';
import AiEngineStep from './AiEngineStep';

type AiEngineProps = {
  className?: string;
};

// Laid out on the 540 x 626 frame of the Figma design; sizes use cqw so it scales as one piece.
// Below the frame, the dashed line stretches so the footer lines up with the bottom of the
// columns beside the engine.
export default function AiEngine({ className }: AiEngineProps) {
  const t = useTranslations('home.ai-engine');

  return (
    <div
      role="img"
      aria-label={t('aria-title')}
      className={cn(
        '@container mx-auto flex w-full max-w-[540px] flex-col',
        className,
      )}
    >
      <div className="relative aspect-[540/626] w-full">
        <div className="absolute inset-x-0 top-0 flex justify-center">
          <span className="flex h-[5.93cqw] items-center gap-[1.48cqw] rounded-full border border-why-aqua/26 bg-why-aqua/10 px-[2.59cqw] text-[max(9px,2.04cqw)] font-medium tracking-[0.12em] text-why-label uppercase rtl:tracking-normal">
            <Sparkles className="size-[2.59cqw] text-why-glow-soft" />
            {t('top-label')}
          </span>
        </div>

        <span className="absolute start-1/2 top-[8.31%] h-[19.65%] border-s border-dashed border-why-glow/20" />
        <AiEngineCore
          label={t('core-label')}
          statuses={AI_ENGINE_STEPS.map((step) => t(`status.${step.key}`))}
          className="absolute start-[22.96%] top-[27.96%] w-[53.89%]"
        />
        <span className="absolute start-1/2 top-[74.44%] bottom-0 border-s border-dashed border-why-glow/20" />

        {AI_ENGINE_STEPS.map((step) => (
          <AiEngineStep
            key={step.key}
            step={step}
            label={t(`steps.${step.key}`)}
          />
        ))}
      </div>

      <span className="ms-[50%] w-0 flex-1 border-s border-dashed border-why-glow/20" />

      <p className="flex items-center justify-center gap-[0.74cqw] pt-[3.33cqw] text-[max(10px,2.22cqw)] font-medium tracking-[0.04em] text-why-label/70 rtl:tracking-normal">
        {AI_ENGINE_FOOTER_KEYS.map((key, index) => (
          <Fragment key={key}>
            {index > 0 && (
              <ArrowRight className="size-[2.22cqw] rtl:rotate-180" />
            )}
            {t(`footer.${key}`)}
          </Fragment>
        ))}
      </p>
    </div>
  );
}
