import { cva } from 'class-variance-authority';
import { Check, X } from 'lucide-react';
import type { HomeWhyTone } from '../types/home.types';

const iconVariants = cva(
  'flex size-[38px] shrink-0 items-center justify-center rounded-xl border',
  {
    variants: {
      tone: {
        legacy:
          'border-why-danger-light/28 bg-why-danger/10 text-why-danger-light',
        model: 'border-why-glow-soft/30 bg-why-glow/12 text-why-glow-soft',
      },
    },
  },
);

type WhyModelIconProps = {
  tone: HomeWhyTone;
};

export default function WhyModelIcon({ tone }: WhyModelIconProps) {
  const Icon = tone === 'legacy' ? X : Check;

  return (
    <span aria-hidden="true" className={iconVariants({ tone })}>
      <Icon strokeWidth={2} className="size-4" />
    </span>
  );
}
