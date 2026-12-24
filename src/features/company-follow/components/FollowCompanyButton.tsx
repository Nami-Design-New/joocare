'use client';

import { CheckCheck, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/shared/components/ui/button';
import { cn } from '@/shared/lib/utils';

type FollowCompanyButtonProps = {
  isFollowing: boolean;
  isPending: boolean;
  onToggle: () => void;
  className?: string;
};

export default function FollowCompanyButton({
  isFollowing,
  isPending,
  onToggle,
  className,
}: FollowCompanyButtonProps) {
  const t = useTranslations('companyFollow');

  return (
    <Button
      type="button"
      variant={isFollowing ? 'outline' : 'default'}
      disabled={isPending}
      onClick={onToggle}
      aria-pressed={isFollowing}
      className={cn(
        'h-10 gap-2 rounded-full px-5 text-sm font-normal',
        !isFollowing && 'hover:bg-primary/90',
        className,
      )}
    >
      {isFollowing ? (
        <CheckCheck aria-hidden className="text-primary" />
      ) : (
        <Plus aria-hidden />
      )}
      {isFollowing ? t('following') : t('follow')}
    </Button>
  );
}
