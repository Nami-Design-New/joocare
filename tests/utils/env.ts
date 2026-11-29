import path from 'node:path';

export type QaRole =
  | 'candidate'
  | 'recruitment_manager'
  | 'admin'
  | 'recruiter'
  | 'branding_specialist'
  | 'hiring_manager';

export type AuthRole = 'candidate' | 'employer';

export type Credentials = { email: string; password: string };

export const QA_ROLES: readonly QaRole[] = [
  'candidate',
  'recruitment_manager',
  'admin',
  'recruiter',
  'branding_specialist',
  'hiring_manager',
];

const ENV_PREFIX: Record<QaRole, string> = {
  candidate: 'QA_CANDIDATE',
  recruitment_manager: 'QA_RECRUITMENT_MANAGER',
  admin: 'QA_ADMIN',
  recruiter: 'QA_RECRUITER',
  branding_specialist: 'QA_BRANDING_SPECIALIST',
  hiring_manager: 'QA_HIRING_MANAGER',
};

function readEnv(name: string) {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export function requireEnv(name: string) {
  const value = readEnv(name);
  if (!value) {
    throw new Error(`Missing ${name}. Set it in .env.test.`);
  }
  return value;
}

export function getAuthRole(role: QaRole): AuthRole {
  return role === 'candidate' ? 'candidate' : 'employer';
}

/** The `companyRole` the backend should report for this account, if any. */
export function getExpectedCompanyRole(role: QaRole) {
  return role === 'candidate' ? undefined : role;
}

export function getCredentials(role: QaRole): Credentials | null {
  const email = readEnv(`${ENV_PREFIX[role]}_EMAIL`);
  const password = readEnv(`${ENV_PREFIX[role]}_PASSWORD`);
  return email && password ? { email, password } : null;
}

export function hasCredentials(role: QaRole) {
  return getCredentials(role) !== null;
}

export function blockedReason(role: QaRole) {
  return `Blocked: no ${ENV_PREFIX[role]}_EMAIL / _PASSWORD in .env.test`;
}

export function authStatePath(role: QaRole) {
  return path.join('playwright', '.auth', `${role}.json`);
}
