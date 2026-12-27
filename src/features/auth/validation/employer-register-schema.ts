import { z } from 'zod';
import { hasValidNationalPhoneLength } from '@/shared/lib/phone';
import { createPasswordSchema } from '@/shared/validation/password-schema';

type CreateRegisterEmployerSchemaOptions = {
  companyNameRequired?: string;
  companyNameMin?: string;
  companyNameMax?: string;
  emailRequired?: string;
  emailInvalid?: string;
  domainRequired?: string;
  personFullNameRequired?: string;
  personFullNameMin?: string;
  personFullNameMax?: string;
  phoneRequired?: string;
  phoneDigits?: string;
  passwordMin?: string;
  passwordMax?: string;
  passwordRequired?: string;
  passwordRules?: string;
  confirmAuthorized?: string;
  termsRequired?: string;
};

export const createRegisterEmployerSchema = ({
  companyNameRequired = 'company name is required',
  companyNameMin = 'company name must be at least 3 characters',
  companyNameMax = 'company name must be less than 100 characters',
  emailRequired = 'email is required',
  emailInvalid = 'Not valid email',
  domainRequired = 'Domain is required',
  personFullNameRequired = 'Person full name is required',
  personFullNameMin = 'Person full name must be at least 3 characters',
  personFullNameMax = 'Person full name must be less than 100 characters',
  phoneRequired = 'Phone number is required',
  phoneDigits = 'Phone number must be between 7-15 digits',
  passwordMin = 'Password must be at least 8 characters',
  passwordMax = 'Password must be less than 15 characters',
  passwordRequired,
  passwordRules,
  confirmAuthorized = 'You must confirm that you are authorized to represent this company',
  termsRequired = 'You must accept the Privacy Policy and Terms & Conditions',
}: CreateRegisterEmployerSchemaOptions = {}) =>
  z.object({
    companyName: z
      .string()
      .nonempty({ message: companyNameRequired })
      .min(3, { message: companyNameMin })
      .max(100, { message: companyNameMax }),
    officialEmail: z
      .string()
      .min(1, { message: emailRequired })
      .email({ message: emailInvalid }),
    domain: z
      .string({
        message: domainRequired,
      })
      .min(1, { message: domainRequired }),
    personFullName: z
      .string({
        message: personFullNameRequired,
      })
      .nonempty({ message: personFullNameRequired })
      .min(3, { message: personFullNameMin })
      .max(100, { message: personFullNameMax }),
    phoneNumber: z
      .string({
        message: phoneRequired,
      })
      .min(1, { message: phoneRequired })
      .refine(hasValidNationalPhoneLength, { message: phoneDigits }),
    createPassword: createPasswordSchema({
      required: passwordRequired,
      min: passwordMin,
      max: passwordMax,
      rules: passwordRules,
    }),
    confirmRegister: z
      .boolean({
        message: confirmAuthorized,
      })
      .refine((val) => val === true, {
        message: confirmAuthorized,
      }),
    termsAndConditions: z
      .boolean({
        message: termsRequired,
      })
      .refine((val) => val === true, {
        message: termsRequired,
      }),
  });

export const RegisterEmployerSchema = createRegisterEmployerSchema();

export type TRegisterEmployerSchema = z.infer<typeof RegisterEmployerSchema>;
