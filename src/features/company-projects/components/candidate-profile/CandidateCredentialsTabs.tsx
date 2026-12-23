'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import CertificateCard from '@/features/candidate-credentials/components/certificates/CertificateCard';
import LicenseCard from '@/features/candidate-credentials/components/licenses/LicenseCard';
import QualificationCard from '@/features/candidate-credentials/components/qualifications/QualificationCard';
import { buttonVariants } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';
import type {
  CandidateCredentialTab,
  ProjectCandidateProfile,
} from '../../types/candidate-profile.types';

const CREDENTIAL_TABS: CandidateCredentialTab[] = [
  'qualifications',
  'certificates',
  'licenses',
];

type CandidateCredentialsTabsProps = Pick<
  ProjectCandidateProfile,
  'qualifications' | 'certificates' | 'licenses'
>;

export default function CandidateCredentialsTabs({
  qualifications,
  certificates,
  licenses,
}: CandidateCredentialsTabsProps) {
  const t = useTranslations('companyPage.projects.candidate-profile');
  const [selectedTab, setSelectedTab] = useState<CandidateCredentialTab | null>(
    null,
  );

  const counts: Record<CandidateCredentialTab, number> = {
    qualifications: qualifications.length,
    certificates: certificates.length,
    licenses: licenses.length,
  };

  const tabs = CREDENTIAL_TABS.filter((tab) => counts[tab] > 0);
  const activeTab = tabs.find((tab) => tab === selectedTab) ?? tabs[0];

  if (!activeTab) return null;

  return (
    <section className="flex flex-col gap-6 rounded-2xl border bg-card p-4">
      <div
        role="tablist"
        aria-label={t('credentials')}
        className="flex w-full gap-2 overflow-x-auto rounded-full p-2 shadow sm:w-fit"
      >
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            id={`credential-tab-${tab}`}
            aria-selected={activeTab === tab}
            aria-controls={`credential-panel-${tab}`}
            onClick={() => setSelectedTab(tab)}
            className={cn(
              buttonVariants({
                variant: activeTab === tab ? 'default' : 'ghost',
                size: 'pill',
              }),
              'shrink-0 text-lg font-normal',
              activeTab !== tab && 'text-muted-foreground',
            )}
          >
            {t(tab)}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={`credential-panel-${activeTab}`}
        aria-labelledby={`credential-tab-${activeTab}`}
        className="flex flex-col gap-3"
      >
        {activeTab === 'qualifications' &&
          qualifications.map((qualification) => (
            <QualificationCard
              key={qualification.id}
              qualification={qualification}
              readOnly
            />
          ))}
        {activeTab === 'certificates' &&
          certificates.map((certificate) => (
            <CertificateCard
              key={certificate.id}
              certificate={certificate}
              readOnly
            />
          ))}
        {activeTab === 'licenses' && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {licenses.map((license) => (
              <LicenseCard key={license.id} license={license} readOnly />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
