'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import NotificationsPushListener from '@/features/notifications/components/NotificationsPushListener';
import { useNotificationsInfinite } from '@/features/notifications/hooks/useGetAllNotifications';
import { useRegisterFcmToken } from '@/features/notifications/hooks/useRegisterFcmToken';
import { Link } from '@/i18n/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { LanguageToggle } from '../LanguageToggle';
import { Button, buttonVariants } from '../ui/button';
import { DrawerScrollableContent } from './DrawerScrollableContent';
import UserDropDown from './UserDropDown';
import HeaderChatLink from './HeaderChatLink';
import { useLocale, useTranslations } from 'next-intl';
import useGetCompanyProfile from '@/features/company-profile/hooks/useGetCompanyProfile';
import useGetCandidateProfile from '@/features/candidate-profile/hooks/useGetCandidateProfile';

const CHAT_HREF = {
  company: '/company/chat',
  candidate: '/candidate/chat',
} as const;

function LanguageToggleSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="hidden h-12 w-24 animate-pulse rounded-full bg-muted md:flex"
    />
  );
}

function HeaderActionsButtons({ companyHeader }: { companyHeader: boolean }) {
  const t = useTranslations();
  const locale = useLocale();

  const router = useRouter();
  const [open, setOpen] = useState(false);
  const openNotifications = useCallback(() => setOpen(true), []);

  const { data: session, status } = useSession();
  const role = session?.authRole;

  const isEmployer = session?.authRole === 'employer' || companyHeader;
  const isCandidate = role === 'candidate' && !companyHeader;
  const token = session?.accessToken || '';

  const { data: companyProfileData } = useGetCompanyProfile({
    token: isEmployer ? token : '',
  });
  const { data: candidateProfileData } = useGetCandidateProfile({
    token: !isEmployer ? token : '',
  });

  const unCountNotification =
    (isEmployer
      ? companyProfileData?.unread_notifications_count
      : candidateProfileData?.unread_notifications_count) ?? 0;

  const isLoading = status === 'loading';
  const isAuthed = status === 'authenticated';
  const chatHref = companyHeader
    ? CHAT_HREF.company
    : isCandidate
      ? CHAT_HREF.candidate
      : null;

  useNotificationsInfinite(role, token, {
    enabled: isAuthed,
  });

  const registerFcmToken = useRegisterFcmToken();

  // Opening the drawer asks for permission again if it was not granted yet.
  useEffect(() => {
    if (!isAuthed || !open) {
      return;
    }

    registerFcmToken();
  }, [isAuthed, open, registerFcmToken]);

  return (
    <>
      <div
        className="flex items-center justify-center space-x-0 lg:space-x-4"
        role="region"
        aria-label="User Actions"
      >
        {/*  Loading Skeleton (prevents flashing) */}
        {isLoading && (
          <div className="hidden items-center gap-3 lg:flex">
            <div className="h-8 w-20 animate-pulse rounded-full bg-muted" />
            <div className="h-8 w-24 animate-pulse rounded-full bg-muted" />
          </div>
        )}

        {/*  Not Authenticated */}
        {!isLoading && !isAuthed && (
          <>
            <Button
              onClick={() => router.push('/auth/candidate/login')}
              variant="default"
              hoverStyle="slideSecondary"
              size="pill"
              className="hidden lg:flex"
            >
              {t('header.login')}
            </Button>

            <Button
              onClick={() => router.push('/auth/candidate/register')}
              variant="outline"
              hoverStyle="slidePrimary"
              size="pill"
              className="hidden lg:flex"
            >
              {t('header.join-now')}
            </Button>
          </>
        )}

        {isAuthed && chatHref && <HeaderChatLink href={chatHref} />}

        {/* Authenticated */}
        {!isLoading && isAuthed && (
          <div className="hidden items-center gap-4 md:flex">
            <Button
              variant="outline"
              className="relative border-border"
              size="icon-circle"
              aria-label="Notifications"
              onClick={() => setOpen(true)}
            >
              <Image
                src="/assets/icons/notification.svg"
                width={24}
                height={24}
                alt="Notification Icon"
              />

              {Number(unCountNotification) > 0 && (
                <span className="absolute top-0 right-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-white">
                  {Number(unCountNotification)}
                </span>
              )}
            </Button>

            <UserDropDown companyHeader={companyHeader} />
          </div>
        )}

        {/*  Always visible */}
        <Suspense fallback={<LanguageToggleSkeleton />}>
          <LanguageToggle aria-label="Toggle Language" />
        </Suspense>

        {/*  Mobile Notifications */}
        {!isLoading && isAuthed && (
          <Button
            variant="outline"
            className="relative h-8 w-8 border-border md:hidden"
            size="icon-circle"
            aria-label="Notifications"
            onClick={() => setOpen(true)}
          >
            <Image
              src="/assets/icons/notification.svg"
              width={14}
              height={14}
              alt="Notification Icon"
            />

            {Number(unCountNotification) > 0 && (
              <span className="absolute top-0 right-0 flex min-h-3 min-w-3 items-center justify-center rounded-full bg-primary px-1 text-[8px] font-bold text-white">
                {Number(unCountNotification)}
              </span>
            )}
          </Button>
        )}

        {/*  Employer Link */}
        {!isLoading && !isAuthed && (
          <Link
            href="/for-employers"
            className={`flex items-center justify-center text-lg text-secondary ${buttonVariants(
              {
                variant: 'outline',
                size: 'xl',
                hoverStyle: 'hoverBorder',
              },
            )}`}
          >
            {t('header.for-employer')}
            {locale === 'ar' ? (
              <ChevronLeft size={24} />
            ) : (
              <ChevronRight size={24} />
            )}
          </Link>
        )}
      </div>

      {isAuthed && role && (
        <NotificationsPushListener
          role={role}
          onOpenNotifications={openNotifications}
        />
      )}

      {/*  Drawer */}
      {open && (
        <DrawerScrollableContent
          title={t('header.notification')}
          open={open}
          onOpenChange={setOpen}
        />
      )}
    </>
  );
}

export default HeaderActionsButtons;
