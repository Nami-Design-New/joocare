import { CircleCheck } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import {
  findJobSearchStatus,
  type JobSearchStatus,
} from '@/shared/lib/job-search-status';
import { cn } from '@/shared/lib/utils';

type ProfileAvatarProps = {
  image: string;
  alt: string;
  isVerified: boolean;
  jobSearchStatus: JobSearchStatus | null;
};

// Profile photo inside a halo and a ring in the job search status color, with the
// status and "Verified" badges. The ring stays green when no status is selected.
export default function ProfileAvatar({
  image,
  alt,
  isVerified,
  jobSearchStatus,
}: ProfileAvatarProps) {
  const t = useTranslations('candidatePage.profile');
  const status = findJobSearchStatus(jobSearchStatus);

  return (
    <div className="flex flex-col items-center">
      <div className="size-46 rounded-full bg-profile-accent/12 p-1">
        <div className="size-full rounded-full bg-card p-1">
          <div
            className={cn(
              'size-full rounded-full p-1',
              status?.backgroundClassName ??
                'bg-linear-to-br from-profile-accent to-assessment-primary',
            )}
          >
            <div className="size-full rounded-full bg-card p-1">
              <Image
                src={image}
                alt={alt}
                width={152}
                height={152}
                className="size-full rounded-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
      {status ? (
        <span
          className={cn(
            'relative -mt-5 max-w-full rounded-full border-2 border-card px-3 py-0.5 text-[13px] font-semibold text-primary-foreground',
            status.backgroundClassName,
          )}
        >
          {t(status.label)}
        </span>
      ) : null}
      {isVerified ? (
        <span
          className={cn(
            'relative flex items-center gap-1.5 rounded-full border-2 border-white bg-profile-verified py-1.5 ps-3.5 pe-4 text-sm font-semibold whitespace-nowrap text-assessment-primary',
            status ? 'mt-1' : '-mt-5',
          )}
        >
          <CircleCheck aria-hidden className="size-4.5" strokeWidth={1.5} />
          {t('verified')}
        </span>
      ) : null}
    </div>
  );
}
