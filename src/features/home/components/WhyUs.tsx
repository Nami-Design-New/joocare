import { useTranslations } from 'next-intl';
import type { HomePageData } from '../types/home.types';
import AiEngine from './AiEngine';
import WhyModelColumn from './WhyModelColumn';

type WhyUsProps = HomePageData['whyJoocare'];

export default function WhyUs({
  title,
  legacyModelTitle,
  legacyModelDescription,
  legacyModels,
  joocareModelTitle,
  joocareModelDescription,
  joocareModels,
}: WhyUsProps) {
  const t = useTranslations('home');

  return (
    <section className="relative isolate overflow-hidden bg-why-bg bg-radial-[closest-side_at_50%_50%] from-why-bg-glow via-why-bg-mid via-49% to-why-bg text-why-ink">
      <div className="mx-auto max-w-[1440px] px-4 pt-10 pb-12 md:px-6 md:pt-16 md:pb-16 xl:px-12 xl:pt-24 xl:pb-24">
        <header className="mx-auto mb-8 max-w-[1040px] text-center md:mb-14">
          <p className="text-sm font-semibold text-why-aqua uppercase">
            {t('why-eyebrow')}
          </p>
          <h2 className="mt-4 mb-5 text-[clamp(30px,3.6vw,51px)] leading-[1.1] font-bold text-why-ink">
            {title}
          </h2>
          <p className="mx-auto text-base leading-[1.3] text-why-ink-soft/72 md:text-lg">
            {t('why-subtitle')}
          </p>
        </header>

        {/* The columns share four rows (tag, title, description, cards); the engine spans them on xl. */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-x-7 md:gap-y-6 xl:grid-cols-[minmax(0,399px)_minmax(480px,1fr)_minmax(0,399px)] xl:grid-rows-[auto_auto_auto_1fr] xl:gap-x-0">
          <WhyModelColumn
            tone="legacy"
            tag={t('legacy-model')}
            title={legacyModelTitle}
            description={legacyModelDescription}
            items={legacyModels}
          />
          <AiEngine className="order-first w-full max-w-[720px] min-w-0 justify-self-center md:col-span-2 md:mb-3 xl:order-none xl:col-span-1 xl:row-span-4 xl:mb-0 xl:max-w-none" />
          <WhyModelColumn
            tone="model"
            tag={t('joocare-model')}
            title={joocareModelTitle}
            description={joocareModelDescription}
            items={joocareModels}
          />
        </div>
      </div>
    </section>
  );
}
