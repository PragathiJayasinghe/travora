import { LoginCredentials } from '../types';

export type LoginFormErrors = Partial<Record<keyof LoginCredentials, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[A-Za-z0-9._-]+$/;
const MIN_USERNAME_LENGTH = 3;

export function validateIdentifier(identifier: string): string | undefined {
  const value = identifier.trim();

  if (!value) {
    return 'Please enter your email or username.';
  }

  if (value.includes('@')) {
    return EMAIL_PATTERN.test(value)
      ? undefined
      : 'Please enter a valid email address.';
  }

  if (value.length < MIN_USERNAME_LENGTH) {
    return `Username must be at least ${MIN_USERNAME_LENGTH} characters.`;
  }

  if (!USERNAME_PATTERN.test(value)) {
    return 'Usernames can only contain letters, numbers, dots, dashes and underscores.';
  }

  return undefined;
}

/**
 * Login only checks presence: password strength rules belong to registration,
 * and enforcing them here could lock out existing accounts.
 */
export function validatePassword(password: string): string | undefined {
  return password.length === 0 ? 'Please enter your password.' : undefined;
}

export function validateLoginForm(values: LoginCredentials): LoginFormErrors {
  const errors: LoginFormErrors = {};

  const identifierError = validateIdentifier(values.identifier);
  if (identifierError) {
    errors.identifier = identifierError;
  }

  const passwordError = validatePassword(values.password);
  if (passwordError) {
    errors.password = passwordError;
  }

  return errors;
}

export function hasFormErrors(errors: LoginFormErrors): boolean {
  return Object.values(errors).some(Boolean);
}
