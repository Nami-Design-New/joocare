'use client';

import type { ComponentProps } from 'react';
import {
  Controller,
  type Control,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';
import DateInputField from '@/shared/components/DateInputField';

type DateFormFieldProps<TValues extends FieldValues, TContext, TOutput> = Omit<
  ComponentProps<typeof DateInputField>,
  'value' | 'onChange' | 'onBlur' | 'error' | 'ref'
> & {
  name: FieldPath<TValues>;
  /** Not needed inside a `FormProvider`. */
  control?: Control<TValues, TContext, TOutput>;
};

// DateInputField connected to a React Hook Form field.
export default function DateFormField<
  TValues extends FieldValues,
  TContext = unknown,
  TOutput = TValues,
>({ name, control, ...props }: DateFormFieldProps<TValues, TContext, TOutput>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <DateInputField
          {...props}
          value={field.value ?? ''}
          onChange={field.onChange}
          onBlur={field.onBlur}
          ref={field.ref}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}
