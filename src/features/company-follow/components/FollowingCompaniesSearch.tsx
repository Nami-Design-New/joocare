'use client';

import type { FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';

type FollowingCompaniesSearchProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

export default function FollowingCompaniesSearch({
  value,
  onChange,
  onSubmit,
}: FollowingCompaniesSearchProps) {
  const t = useTranslations('companyFollow');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="flex w-full max-w-xl items-center gap-2 rounded-full bg-muted p-1.5"
    >
      <Input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={t('search-placeholder')}
        aria-label={t('search-placeholder')}
        className="h-11 flex-1 rounded-full border-0 bg-card px-4 shadow-none"
      />
      <Button
        type="submit"
        className="h-11 rounded-full px-5 hover:bg-primary/90"
      >
        {t('search')}
      </Button>
    </form>
  );
}
