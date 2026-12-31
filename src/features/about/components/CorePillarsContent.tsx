'use client';

import SectionTitle from '@/features/home/components/SectionTitle';
import { Link } from '@/i18n/navigation';
import { buttonVariants } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';
import { useState } from 'react';
import type { AboutPillar } from '../types/about.types';
import BrandHighlight from './BrandHighlight';
import CorePillarsAccordionItem from './CorePillarsAccordionItem';
import { useTranslations } from 'next-intl';

export default function CorePillarsContent({
  title,
  items,
}: {
  title: string;
  items: AboutPillar[];
}) {
  const [openIndex, setOpenIndex] = useState(0);
  const t = useTranslations();

  return (
    <div className="px-1 sm:px-0">
      <div className="mb-4">
        <SectionTitle
          sectionTitle={t('aboutPage.why-choose-us')}
          textColor="text-dark"
        />
      </div>

      <h2 className="mb-6 text-xl leading-tight font-bold text-secondary sm:mb-8 sm:text-4xl lg:text-5xl">
        <BrandHighlight text={title} />
      </h2>

      <div className="space-y-6">
        {items.map((pillar, index) => (
          <CorePillarsAccordionItem
            key={pillar.id}
            pillar={pillar}
            isOpen={openIndex === index}
            onToggle={() => setOpenIndex(openIndex === index ? -1 : index)}
          />
        ))}
      </div>

      <Link
        href={'/auth/candidate/login'}
        className={cn(
          buttonVariants({
            variant: 'default',
            size: 'pill',
            hoverStyle: 'slideSecondary',
          }),
          'mt-8 w-full justify-center gap-2 sm:w-fit',
        )}
      >
        {t('aboutPage.get-started-for-free')}
      </Link>
    </div>
  );
}
