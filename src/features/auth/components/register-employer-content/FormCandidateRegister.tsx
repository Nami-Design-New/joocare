'use client';

import { typedZodResolver } from '@/shared/lib/typed-zod-resolver';
import { Controller, SubmitHandler, useForm, useWatch } from 'react-hook-form';
import { useTranslations } from 'next-intl';

import { InputField } from '@/shared/components/InputField';
import PasswordRequirements from '@/shared/components/PasswordRequirements';
import LabelCheckbox from '@/shared/components/LabelCheckbox';
import { SelectInputField } from '@/shared/components/SelectInputField';
import { Button } from '@/shared/components/ui/button';

import { PhoneInputCode } from '@/shared/components/PhoneInputCode';
import useGetJobTitles from '@/shared/hooks/useGetJobTitles';
import { useEffect, useState } from 'react';
import { useRouter } from '@/i18n/navigation';
import { parsePhoneNumber } from 'react-phone-number-input';
import { OTHER_JOB_TITLE_VALUE } from '../../constants';
import { useRegisterCandidate } from '../../hooks/useRegisterCandidate';
import {
  createRegisterCandidateSchema,
  TRegisterCandidateSchema,
} from '../../validation/candidate-register-schema';
import { OTPModal } from '../forget-password/OtpModal';
import ConfirmAccountTypeModal from './ConfirmAccountTypeModal';
import {
  consumeRegisterHandoff,
  saveRegisterHandoff,
} from '../../lib/register-handoff';
import {
  clearPendingEmailVerification,
  savePendingEmailVerification,
} from '../../lib/pending-email-verification';
import { usePendingEmailVerification } from '../../hooks/usePendingEmailVerification';
import useGetCountries from '@/shared/hooks/useGetCountries';
import useGetCitiesByCountryId from '@/shared/hooks/useGetCitiesByCountryId';
import { FilepondUpload } from '@/shared/components/FilepondUpload';

const CV_ACCEPTED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const CV_MAX_SIZE = 10 * 1024 * 1024;

const FormCandidateRegister = () => {
  const t = useTranslations();
  const router = useRouter();
  const verificationEmail = usePendingEmailVerification('candidate');
  const [pendingData, setPendingData] =
    useState<TRegisterCandidateSchema | null>(null);
  const [countrySearchCurrent, setCountrySearchCurrent] = useState('');
  const [countrySearch, setCountrySearch] = useState('');
  const [jobTitleSearch, setJobTitleSearch] = useState('');
  const {
    jobTitles,
    isLoading,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useGetJobTitles(jobTitleSearch);
  const {
    countries: currentCountries,
    hasNextPage: currentCountryHasNextPage,
    fetchNextPage: currentCountryFetchNextPage,
    isFetchingNextPage: currentCountryIsFetchingNextPage,
  } = useGetCountries(countrySearchCurrent);
  const {
    countries,
    hasNextPage: countryHasNextPage,
    fetchNextPage: countryFetchNextPage,
    isFetchingNextPage: countryIsFetchingNextPage,
  } = useGetCountries(countrySearch);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<TRegisterCandidateSchema>({
    resolver: typedZodResolver(
      createRegisterCandidateSchema({
        phoneRequired: t('authPage.validation.phone-required'),
        phoneInvalid: t('authPage.validation.phone-invalid'),
        phoneDigits: t('authPage.validation.phone-digits'),
        fullNameRequired: t('authPage.validation.full-name-required'),
        fullNameMin: t('authPage.validation.full-name-min'),
        emailRequired: t('authPage.validation.email-required'),
        emailInvalid: t('authPage.validation.email-invalid-detailed'),
        jobTitleRequired: t('authPage.validation.job-title-required'),
        countryRequired: t('authPage.validation.country-required'),
        cityRequired: t('authPage.validation.city-required'),
        cvRequired: t('authPage.validation.cv-required'),
        passwordRequired: t('authPage.validation.password-required'),
        passwordMin: t('common.password-validation.minimum-error'),
        passwordMax: t('authPage.validation.password-max'),
        passwordRules: t('common.password-validation.invalid'),
        otherJobTitleRequired: t(
          'authPage.validation.other-job-title-required',
        ),
        licenseCountryRequired: t(
          'authPage.validation.license-country-required',
        ),
        licenseTitleRequired: t('authPage.validation.license-title-required'),
        licenseTitleMin: t('authPage.validation.license-title-min'),
        licenseTitleMax: t('authPage.validation.license-title-max'),
      }),
    ),
    defaultValues: {
      uploadCV: '',
      confirmRegister: false,
      uploadLicense: '',
    },
    mode: 'onChange', // Validate on blur for better UX
    shouldUnregister: true,
  });

  const countryId = useWatch({ control, name: 'country' });
  const selectedJobTitle = useWatch({ control, name: 'jobTitle' });
  const {
    cities,
    hasNextPage: cityHasNextPage,
    fetchNextPage: cityFetchNextPage,
    isFetchingNextPage: cityIsFetchingNextPage,
  } = useGetCitiesByCountryId(Number(countryId));

  const confirmRegisterValue = useWatch({ control, name: 'confirmRegister' });
  const createPassword = useWatch({ control, name: 'createPassword' });
  const isOtherJobTitle = selectedJobTitle === OTHER_JOB_TITLE_VALUE;
  const jobTitleOptions = [
    { label: t('authPage.common.other'), value: OTHER_JOB_TITLE_VALUE },
    ...jobTitles.map((jt) => ({ label: jt.title, value: String(jt.id) })),
  ];
  const { mutate: submitRegister, isPending } = useRegisterCandidate(() =>
    savePendingEmailVerification({
      email: getValues('email'),
      role: 'candidate',
    }),
  );

  const handleEmailVerificationOpenChange = (open: boolean) => {
    if (!open) clearPendingEmailVerification();
  };

  // A city only belongs to one country, so a new country clears the city.
  const handleCountryChange = (
    nextCountry: string,
    onChange: (value: string) => void,
  ) => {
    const previousCountry = getValues('country');
    onChange(nextCountry);
    if (nextCountry === previousCountry) return;

    setValue('city', '');
  };

  useEffect(() => {
    if (confirmRegisterValue) {
      return;
    }

    setValue('specificCountry', '');
    setValue('licenseTitle', '');
    setValue('licenseNumber', '');
    setValue('uploadLicense', '');
    clearErrors([
      'specificCountry',
      'licenseTitle',
      'licenseNumber',
      'uploadLicense',
    ]);
  }, [clearErrors, confirmRegisterValue, setValue]);

  // Fill the shared fields when the user switched here from the company form.
  useEffect(() => {
    const handoff = consumeRegisterHandoff();
    if (!handoff) return;
    setValue('fullName', handoff.name);
    setValue('email', handoff.email);
    setValue('phoneNumber', handoff.phoneNumber);
  }, [setValue]);

  // The form is valid: ask the user to confirm the account type before sending.
  const onSubmit: SubmitHandler<TRegisterCandidateSchema> = (data) => {
    setPendingData(data);
  };

  const handleSwitchToEmployer = () => {
    if (pendingData) {
      saveRegisterHandoff({
        name: pendingData.fullName,
        email: pendingData.email,
        phoneNumber: pendingData.phoneNumber,
      });
    }
    router.push('/auth/employer/register');
  };

  const handleConfirmRegister = () => {
    if (!pendingData) return;
    const data = pendingData;
    const parsed = parsePhoneNumber(data.phoneNumber);

    submitRegister(
      {
        name: data.fullName,
        email: data.email,
        phone: parsed?.nationalNumber ?? '',
        phone_code: `+${parsed?.countryCallingCode ?? ''}`,
        job_title_id:
          data.jobTitle === OTHER_JOB_TITLE_VALUE ? undefined : data.jobTitle,
        title:
          data.jobTitle === OTHER_JOB_TITLE_VALUE
            ? data.otherJobTitle.trim()
            : undefined,
        country_id: data.country,
        city_id: data.city,
        password: data.createPassword,
        has_medical_license: data.confirmRegister,
        license_country_id: data.specificCountry,
        license_title: data.licenseTitle,
        license_number: data.licenseNumber,
        cv: data.uploadCV,
        license_image: data.uploadLicense,
      },
      { onSettled: () => setPendingData(null) },
    );
  };

  const handleCvUploadError = (message: string | null) => {
    if (!message) {
      clearErrors('uploadCV');
      return;
    }

    setError('uploadCV', {
      type: 'manual',
      message,
    });
  };

  const handleLicenseUploadError = (message: string | null) => {
    if (!message) {
      clearErrors('uploadLicense');
      return;
    }

    setError('uploadLicense', {
      type: 'manual',
      message,
    });
  };

  return (
    <>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 flex flex-col gap-5"
      >
        {/* Full Name */}
        <InputField
          id="fullName"
          label={t('authPage.common.full-name')}
          type="text"
          placeholder={t('authPage.placeholders.full-name')}
          {...register('fullName')}
          error={errors.fullName?.message}
        />

        {/* Email */}
        <InputField
          id="email"
          type="email"
          label={t('authPage.common.email')}
          placeholder={t('authPage.placeholders.email')}
          {...register('email')}
          error={errors.email?.message}
        />

        <>
          <label htmlFor="phoneNumber" className="mx-1 -mb-4 font-semibold">
            {t('authPage.common.phone-number')}
          </label>
          <Controller
            name="phoneNumber"
            control={control}
            render={({ field }) => (
              <PhoneInputCode
                {...field}
                defaultCountry="AE"
                id="phoneNumber"
                className="w-full"
                placeholder={t('authPage.placeholders.phone-number')}
                onChange={(value) => field.onChange(value)}
                error={errors.phoneNumber?.message ? true : false}
              />
            )}
          />
          {errors.phoneNumber && (
            <span className="-mt-4 text-[12px] text-red-500">
              {errors.phoneNumber.message}
            </span>
          )}
        </>

        {/* Job Title */}
        <Controller
          name="jobTitle"
          control={control}
          render={({ field }) => (
            <SelectInputField
              id="jobTitle"
              label={t('authPage.common.job-title')}
              withSearchInput={true}
              onSearchChange={setJobTitleSearch}
              placeholder={t('authPage.placeholders.job-title')}
              {...field}
              error={
                errors.jobTitle?.message ??
                (error instanceof Error ? error.message : undefined)
              }
              options={jobTitleOptions}
              disabled={isLoading}
              onReachEnd={() => fetchNextPage()}
              hasNextPage={!!hasNextPage}
              isFetchingNextPage={isFetchingNextPage}
            />
          )}
        />

        {isOtherJobTitle && (
          <InputField
            id="otherJobTitle"
            type="text"
            label={t('authPage.common.other-job-title')}
            placeholder={t('authPage.placeholders.job-title')}
            {...register('otherJobTitle')}
            error={errors.otherJobTitle?.message}
          />
        )}

        {/* Current Location */}
        <div>
          <label htmlFor="country" className="mx-1 mb-2 block font-semibold">
            {t('authPage.common.current-location')}
          </label>
          <div className="flex items-center gap-2">
            <Controller
              name="country"
              control={control}
              render={({ field }) => (
                <SelectInputField
                  withSearchInput
                  onSearchChange={setCountrySearchCurrent}
                  id="country"
                  placeholder={t('authPage.common.country-lower')}
                  {...field}
                  onChange={(value) =>
                    handleCountryChange(value, field.onChange)
                  }
                  options={currentCountries.map((c) => ({
                    label: c.name,
                    value: String(c.id),
                  }))}
                  error={errors.country?.message}
                  onReachEnd={() => currentCountryFetchNextPage()}
                  hasNextPage={!!currentCountryHasNextPage}
                  isFetchingNextPage={currentCountryIsFetchingNextPage}
                />
              )}
            />
            <Controller
              name="city"
              control={control}
              render={({ field }) => (
                <SelectInputField
                  withSearchInput
                  id="city"
                  placeholder={t('authPage.common.city-lower')}
                  {...field}
                  error={errors.city?.message}
                  options={cities.map((c) => ({
                    label: c.name,
                    value: String(c.id),
                  }))}
                  disabled={!countryId}
                  onReachEnd={() => cityFetchNextPage()}
                  hasNextPage={!!cityHasNextPage}
                  isFetchingNextPage={cityIsFetchingNextPage}
                />
              )}
            />
          </div>
        </div>

        {/* Password */}
        <InputField
          id="createPassword"
          type="password"
          hidePasswordErrorMessage
          aria-describedby="createPassword-password-rules"
          label={t('authPage.common.create-password')}
          placeholder="******"
          {...register('createPassword')}
          error={errors.createPassword?.message}
        />
        <PasswordRequirements
          id="createPassword-password-rules"
          value={createPassword ?? ''}
          hasError={!!errors.createPassword}
        />

        {/* Upload CV */}
        <Controller
          name="uploadCV"
          control={control}
          render={({ field }) => (
            <FilepondUpload
              label={t('authPage.common.upload-cv')}
              value={field.value}
              acceptedFileTypes={CV_ACCEPTED_FILE_TYPES}
              invalidTypeMessage={t('authPage.validation.cv-invalid-type')}
              onUploadSuccess={(imagePath) => {
                field.onChange(imagePath);
                clearErrors('uploadCV');
              }}
              onUploadError={handleCvUploadError}
              onRemove={() => {
                field.onChange('');
                clearErrors('uploadCV');
              }}
              allowMultiple={false}
              maxFiles={1}
              maxSize={CV_MAX_SIZE}
              error={errors.uploadCV?.message}
            />
          )}
        />

        {/* Medical License Checkbox */}
        <Controller
          name="confirmRegister"
          control={control}
          render={({ field }) => (
            <LabelCheckbox
              id="confirmRegister"
              checked={field.value}
              onCheckedChange={field.onChange}
              error={errors.confirmRegister?.message}
            >
              {t('authPage.forms.candidate-register.has-medical-license')}
            </LabelCheckbox>
          )}
        />

        {/* Conditional License Fields */}
        {confirmRegisterValue && (
          <>
            <>
              <Controller
                name="specificCountry"
                control={control}
                render={({ field }) => (
                  <SelectInputField
                    withSearchInput
                    onSearchChange={setCountrySearch}
                    label={t('authPage.common.country')}
                    id="specificCountry"
                    placeholder={t('authPage.placeholders.license-country')}
                    error={errors.specificCountry?.message ? true : false}
                    {...field}
                    options={countries.map((c) => ({
                      label: c.name,
                      value: String(c.id),
                    }))}
                    onReachEnd={() => countryFetchNextPage()}
                    hasNextPage={!!countryHasNextPage}
                    isFetchingNextPage={countryIsFetchingNextPage}
                  />
                )}
              />

              <span
                className={`mx-1 -mt-3 block text-[12px] ${errors.specificCountry?.message ? 'text-red-500' : 'text-primary'}`}
              >
                {t('authPage.forms.candidate-register.license-country-help')}
              </span>
            </>

            <InputField
              id="licenseTitle"
              label={t('authPage.common.license-title')}
              placeholder={t('authPage.placeholders.license-title')}
              {...register('licenseTitle')}
              error={errors.licenseTitle?.message}
            />
            <InputField
              id="licenseNumber"
              label={t('authPage.common.license-number')}
              hint={t('authPage.common.optional')}
              placeholder={t('authPage.placeholders.license-number')}
              {...register('licenseNumber')}
              error={errors.licenseNumber?.message}
            />

            <Controller
              name="uploadLicense"
              control={control}
              render={({ field }) => (
                <FilepondUpload
                  label={t('authPage.common.upload-license-image')}
                  hint={t('authPage.common.optional')}
                  value={field.value}
                  onUploadSuccess={(imagePath) => {
                    field.onChange(imagePath);
                    clearErrors('uploadLicense');
                  }}
                  onUploadError={handleLicenseUploadError}
                  onRemove={() => {
                    field.onChange('');
                    clearErrors('uploadLicense');
                  }}
                  allowMultiple={false}
                  maxFiles={1}
                  acceptedFileTypes={['image/*']}
                  error={errors.uploadLicense?.message}
                  maxSize={5 * 1024 * 1024}
                />
              )}
            />
          </>
        )}

        {/* Submit Button */}
        <div className="mt-2.5 flex justify-center">
          <Button
            hoverStyle="slideSecondary"
            className="w-1/3"
            size="pill"
            type="submit"
            disabled={isPending}
          >
            {isPending
              ? t('authPage.common.registering')
              : t('authPage.common.register')}
          </Button>
        </div>
      </form>
      <ConfirmAccountTypeModal
        open={pendingData !== null}
        onOpenChange={(open) => {
          if (!open) setPendingData(null);
        }}
        accountType="candidate"
        onConfirm={handleConfirmRegister}
        onSwitch={handleSwitchToEmployer}
        isPending={isPending}
      />
      <OTPModal
        open={verificationEmail !== null}
        onOpenChange={handleEmailVerificationOpenChange}
        email={verificationEmail ?? undefined}
        role="candidate"
        purpose="email-confirm"
      />
    </>
  );
};

export default FormCandidateRegister;
