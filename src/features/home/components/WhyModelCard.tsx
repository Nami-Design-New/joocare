import { cva } from 'class-variance-authority';
import type { HomeWhyModel, HomeWhyTone } from '../types/home.types';
import WhyModelIcon from './WhyModelIcon';

const modelCardVariants = cva(
  'grid grid-cols-[auto_1fr] items-center gap-3.5 rounded-2xl border p-4',
  {
    variants: {
      tone: {
        legacy: 'border-white/10 bg-white/5',
        model: 'border-why-aqua/14 bg-why-aqua/6',
      },
    },
  },
);

const descriptionVariants = cva('text-[13px] leading-[19px]', {
  variants: {
    tone: {
      legacy: 'text-why-ink-soft/56',
      model: 'text-why-ink-soft/62',
    },
  },
});

type WhyModelCardProps = {
  tone: HomeWhyTone;
  item: HomeWhyModel;
};

export default function WhyModelCard({ tone, item }: WhyModelCardProps) {
  return (
    <article className={modelCardVariants({ tone })}>
      <WhyModelIcon tone={tone} />
      <div>
        <h4 className="mb-0.5 text-base leading-tight font-semibold">
          {item.title}
        </h4>
        <p className={descriptionVariants({ tone })}>{item.description}</p>
      </div>
    </article>
  );
}
