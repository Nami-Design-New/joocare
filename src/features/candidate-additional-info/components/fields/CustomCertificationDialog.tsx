'use client';

import { useState, type KeyboardEvent } from 'react';
import { useTranslations } from 'next-intl';
import { InputField } from '@/shared/components/InputField';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';

type CustomCertificationDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  placeholder: string;
  onAdd: (value: string) => void;
};

// Modal opened when "Other" is picked in Certifications. Pressing Enter or
// clicking Add appends the typed value as a chip without submitting the form.
export default function CustomCertificationDialog({
  open,
  onOpenChange,
  placeholder,
  onAdd,
}: CustomCertificationDialogProps) {
  const t = useTranslations('candidatePage.additional-info');
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setValue('');
      setError('');
    }
    onOpenChange(nextOpen);
  };

  const handleAdd = () => {
    const trimmed = value.trim();
    if (!trimmed) {
      setError(t('errors.other-required'));
      return;
    }
    onAdd(trimmed);
    setValue('');
    setError('');
    onOpenChange(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    event.stopPropagation();
    handleAdd();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader className="sm:text-start">
          <DialogTitle>{t('custom-certification.title')}</DialogTitle>
          <DialogDescription>
            {t('custom-certification.description')}
          </DialogDescription>
        </DialogHeader>
        <InputField
          id="custom-certification-input"
          aria-label={placeholder}
          placeholder={placeholder}
          value={value}
          error={error || undefined}
          autoFocus
          onChange={(event) => {
            setValue(event.currentTarget.value);
            if (error) setError('');
          }}
          onKeyDown={handleKeyDown}
        />
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
          >
            {t('cancel')}
          </Button>
          <Button type="button" onClick={handleAdd}>
            {t('custom-certification.add')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
