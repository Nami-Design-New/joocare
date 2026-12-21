'use client';

import { Building2, LoaderCircle, UserRound, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { PasswordResetRole } from '../../lib/password-reset';
import ModalHeading from '@/shared/components/modals/ModalHeading';
import ModalInfoPanel from '@/shared/components/modals/ModalInfoPanel';
import { Button } from '@/shared/components/ui/button';
import { Dialog, DialogContent } from '@/shared/components/ui/dialog';

type ConfirmAccountTypeModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accountType: PasswordResetRole;
  onConfirm: () => void;
  onSwitch: () => void;
  isPending?: boolean;
};

// Shown after the register form is valid and before it is sent, so nobody
// creates a company account by mistake (or a candidate account).
export default function ConfirmAccountTypeModal({
  open,
  onOpenChange,
  accountType,
  onConfirm,
  onSwitch,
  isPending = false,
}: ConfirmAccountTypeModalProps) {
  const t = useTranslations(`authPage.confirm-account-type.${accountType}`);
  const tCommon = useTranslations('authPage.confirm-account-type');
  const Icon = accountType === 'employer' ? Building2 : UserRound;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!isPending) onOpenChange(next);
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="flex max-w-150 flex-col gap-6 rounded-3xl border-0 bg-card p-6 text-start shadow-xl sm:p-10"
      >
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          disabled={isPending}
          aria-label={tCommon('close')}
          className="absolute end-6 top-6 flex size-10 items-center justify-center rounded-full bg-muted transition-colors hover:bg-muted/80"
        >
          <X aria-hidden="true" className="size-5" />
        </button>

        <span className="flex size-16 items-center justify-center rounded-2xl bg-primary-bg text-primary">
          <Icon aria-hidden="true" className="size-8" />
        </span>

        <div className="flex flex-col gap-3">
          <ModalHeading
            className="text-start sm:text-start"
            title={tCommon('title')}
            description={t.rich('about-to-create', {
              highlight: (chunks) => (
                <strong className="font-semibold text-primary">{chunks}</strong>
              ),
            })}
            descriptionClassName="text-lg text-secondary"
          />
          <p className="text-base leading-relaxed text-muted-foreground">
            {t('description')}
          </p>
        </div>

        <ModalInfoPanel
          tone="warning"
          title={t('hint-title')}
          description={t('hint-text')}
        />

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            size="pill"
            onClick={onSwitch}
            disabled={isPending}
            className="flex-1 border-primary text-base font-semibold text-primary"
          >
            {t('switch')}
          </Button>
          <Button
            type="button"
            size="pill"
            onClick={onConfirm}
            disabled={isPending}
            className="flex-1 gap-2 text-base font-semibold"
          >
            {isPending ? (
              <LoaderCircle
                aria-hidden="true"
                className="size-5 animate-spin"
              />
            ) : null}
            {t('confirm')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
