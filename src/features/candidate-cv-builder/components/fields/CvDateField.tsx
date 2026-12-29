'use client';

import type { ComponentProps } from 'react';
import type { FieldPath } from 'react-hook-form';
import DateFormField from '@/shared/components/DateFormField';
import { cn } from '@/shared/lib/utils';
import type { CvBuilderValues } from '../../types/cv-builder.types';
import { useFieldBackground, useFieldId } from './field-surface';

type CvDateFieldProps = Omit<
  ComponentProps<typeof DateFormField<CvBuilderValues>>,
  'id' | 'name' | 'control'
> & {
  name: FieldPath<CvBuilderValues>;
};

// Date field bound to the CV builder form.
export default function CvDateField({
  name,
  className,
  ...props
}: CvDateFieldProps) {
  const background = useFieldBackground();
  const id = useFieldId(name);

  return (
    <DateFormField<CvBuilderValues>
      {...props}
      id={id}
      name={name}
      className={cn(background, className)}
    />
  );
}
