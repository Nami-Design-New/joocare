'use client';

import { useTranslations } from 'next-intl';
import type {
  CandidatePersonalDetails,
  CandidateProfessionalProfile,
  CandidateProfileViewModel,
} from '../types/profile.types';
import HiringReadiness from './side/HiringReadiness';
import ProfileAvatar from './side/ProfileAvatar';
import ProfileInfoList from './side/ProfileInfoList';
import UploadCvSection from './UploadCvSection';

type SideContentInfosProps = {
  profile: CandidateProfileViewModel | null;
  professional: CandidateProfessionalProfile;
  personal: CandidatePersonalDetails;
};

const DEFAULT_PROFILE_IMAGE = '/assets/profile_image.svg';

// Profile home side panel: photo, hiring readiness, details and CV.
export default function SideContentInfos({
  profile,
  professional,
  personal,
}: SideContentInfosProps) {
  const t = useTranslations('candidatePage.profile');

  return (
    <aside className="flex flex-col gap-7 rounded-2xl border border-border bg-card p-4">
      <section className="flex flex-col items-center gap-3 text-center">
        <ProfileAvatar
          image={profile?.image || DEFAULT_PROFILE_IMAGE}
          alt={t('profile-image')}
          isVerified={Boolean(profile?.isVerified)}
          jobSearchStatus={personal.jobSearchStatus}
        />
        <div className="flex flex-col gap-2">
          <h2 className="text-[21px] leading-6.5 font-semibold text-foreground">
            {profile?.name || t('candidate')}
          </h2>
          <span className="text-sm font-semibold text-assessment-primary">
            {profile?.jobTitle || t('candidate-account')}
          </span>
          {profile?.lastActive && (
            <p className="flex items-center justify-center gap-1.5 text-[13px] text-muted-foreground">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-muted-foreground"
              />
              {t('last-active')} <bdi>{profile.lastActive}</bdi>
            </p>
          )}
        </div>
      </section>

      <HiringReadiness
        score={profile?.hiring_readiness_score ?? 0}
        missingItems={profile?.missing_score_items ?? []}
      />

      <ProfileInfoList
        profile={profile}
        professional={professional}
        personal={personal}
      />

      <UploadCvSection
        cvUrl={profile?.cv ?? null}
        cvFileName={profile?.cvFileName ?? null}
        cvFileSize={profile?.cvFileSize ?? null}
      />
    </aside>
  );
}
