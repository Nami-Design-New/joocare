import { useTranslations } from 'next-intl';
import SectionTitle from './SectionTitle';

export default function WhyIntro() {
  const t = useTranslations('home');

  return (
    <section className="bg-white">
      <div className="layout-shell pb-10 text-center">
        <div className="layout-content">
          <div className="mx-auto flex max-w-108 flex-col items-center justify-center gap-4 leading-tight">
            <SectionTitle sectionTitle={t('why-joocare')} />
            <h2>{t('why-title')}</h2>
          </div>
        </div>
      </div>
    </section>
  );
}
