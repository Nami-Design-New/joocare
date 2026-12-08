'use client';

import CompanyFollowActions from '@/features/company-follow/components/CompanyFollowActions';
import { useToggleFollowCompany } from '@/features/company-follow/hooks/useToggleFollowCompany';
import LoginAlertModal from '@/shared/components/modals/LoginAlertModal';
import { cn } from '@/shared/lib/utils';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { CompanyProfile } from '../company-profile.type';

export default function HeaderSection({
  company,
}: {
  company: CompanyProfile;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const follow = useToggleFollowCompany({
    companyId: company.id,
    initialIsFollowing: company.is_following ?? false,
    initialFollowersCount: company.followers_count ?? null,
    onAuthRequired: () => setLoginModalOpen(true),
  });

  const followActions = (className: string) => (
    <CompanyFollowActions
      followersCount={follow.followersCount}
      isFollowing={follow.isFollowing}
      isPending={follow.isPending}
      canFollow={follow.canFollow}
      onToggle={follow.toggleFollow}
      className={className}
    />
  );

  return (
    <>
      <LoginAlertModal open={loginModalOpen} onOpenChange={setLoginModalOpen} />
      <div className="mb-20 h-72 w-full">
        <div className="relative">
          {/* COVER */}
          <div
            className={cn(
              'relative h-75 w-full rounded-[40px] border bg-muted',
              'flex items-center justify-center overflow-hidden',
              'transition hover:bg-border',
            )}
          >
            <Image
              src={company?.cover ?? '/assets/cover.svg'}
              alt={t('sharedCompanyProfilePage.cover-image', {
                companyName:
                  company.name ?? t('sharedCompanyProfilePage.this-company'),
              })}
              fill
              className="object-cover"
            />
          </div>

          {/* LOGO */}
          <div
            className={cn(
              `absolute -bottom-16 ${locale === 'ar' ? 'right-8' : 'left-8'}`,
              'h-37.5 w-37.5 rounded-full border bg-white',
              'flex items-center justify-center',
              'ring-4 ring-white',
            )}
          >
            <Image
              src={company?.image ?? '/assets/image_2.svg'}
              alt={t('sharedCompanyProfilePage.logo-image', {
                companyName:
                  company.name ?? t('sharedCompanyProfilePage.this-company'),
              })}
              fill
              className="rounded-full object-cover"
            />
          </div>
        </div>
        <div className="mt-2 hidden items-center justify-start lg:flex">
          <div className="w-48"></div>
          <h2 className="text-[28px] font-semibold">{company.name}</h2>
          {followActions('ms-auto')}
        </div>
      </div>

      <h2 className="mb-4 text-[28px] font-semibold lg:mb-0 lg:opacity-0">
        {company.name}
      </h2>
      {followActions('mb-8 justify-between lg:hidden')}
    </>
  );
}
