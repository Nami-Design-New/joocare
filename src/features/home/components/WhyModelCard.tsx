import { cva } from 'class-variance-authority';
import type { HomeWhyModel, HomeWhyTone } from '../types/home.types';
import WhyModelIcon from './WhyModelIcon';

const modelCardVariants = cva(
  'grid flex-1 grid-cols-[auto_1fr] items-center gap-3.5 rounded-2xl border p-4 xl:gap-3 2xl:gap-3.5',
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
        {/* Smaller between xl and 2xl, where the three columns leave the cards narrowest. */}
        <h4 className="mb-0.5 text-base leading-tight font-semibold xl:text-sm 2xl:text-base">
          {item.title}
        </h4>
        <p className={descriptionVariants({ tone })}>{item.description}</p>
      </div>
    </article>
  );
}
