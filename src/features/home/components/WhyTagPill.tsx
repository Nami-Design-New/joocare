import type { ReactNode } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '@/shared/lib/utils';
import type { HomeWhyTone } from '../types/home.types';
import WhyTagMark from './WhyTagMark';

const tagPillVariants = cva(
  'inline-flex h-[30px] items-center gap-2 rounded-full border px-3 text-[11px] font-medium uppercase',
  {
    variants: {
      tone: {
        legacy: 'border-white/12 bg-white/6 text-white/78',
        model: 'border-why-aqua/22 bg-why-aqua/9 text-why-label',
      },
    },
  },
);

type WhyTagPillProps = {
  tone: HomeWhyTone;
  children: ReactNode;
  className?: string;
};

export default function WhyTagPill({
  tone,
  children,
  className,
}: WhyTagPillProps) {
  return (
    <span className={cn(tagPillVariants({ tone }), className)}>
      <WhyTagMark tone={tone} />
      {children}
    </span>
  );
}
