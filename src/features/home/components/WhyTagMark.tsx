import { cva } from 'class-variance-authority';
import type { HomeWhyTone } from '../types/home.types';

const tagMarkVariants = cva('size-[7px] shrink-0 rounded-full', {
  variants: {
    tone: {
      legacy: 'bg-why-danger-light',
      model: 'bg-why-glow',
    },
  },
});

type WhyTagMarkProps = {
  tone: HomeWhyTone;
};

export default function WhyTagMark({ tone }: WhyTagMarkProps) {
  return <span aria-hidden="true" className={tagMarkVariants({ tone })} />;
}
