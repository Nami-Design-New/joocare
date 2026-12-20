import type { HomeWhyModel, HomeWhyTone } from '../types/home.types';
import WhyModelCard from './WhyModelCard';
import WhyTagPill from './WhyTagPill';

type WhyModelColumnProps = {
  tone: HomeWhyTone;
  tag: string;
  title: string;
  description: string;
  items: HomeWhyModel[];
};

export default function WhyModelColumn({
  tone,
  tag,
  title,
  description,
  items,
}: WhyModelColumnProps) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <WhyTagPill tone={tone} className="self-start">
        {tag}
      </WhyTagPill>
      <h3 className="text-2xl leading-tight font-bold md:text-[28px]">
        {title}
      </h3>
      <p className="text-[15px] leading-[1.55] text-why-ink-soft/62">
        {description}
      </p>
      <div className="flex flex-col gap-3">
        {items.map((item) => (
          <WhyModelCard key={item.id} tone={tone} item={item} />
        ))}
      </div>
    </div>
  );
}
