'use client';

import { usePathname, useRouter } from '@/i18n/navigation';
import AlertModal from './AlertModal';

type LoginAlertModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function LoginAlertModal({
  open,
  onOpenChange,
}: LoginAlertModalProps) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <AlertModal
      open={open}
      onOpenChange={onOpenChange}
      title="Unlock your opportunities"
      description="Sign in to explore relevant roles, manage applications, and stay updated on opportunities tailored to your profile."
      confirmLabel="Login"
      hasCancelButton={false}
      onConfirm={() => {
        onOpenChange(false);
        // Bring the candidate back to this page (e.g. the job) after login.
        router.push({
          pathname: '/auth/candidate/login',
          query: { callbackUrl: pathname },
        });
      }}
    />
  );
}
