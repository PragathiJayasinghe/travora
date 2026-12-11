import { RegisterFormValues } from '../types';

export type RegisterFormErrors = Partial<
  Record<keyof RegisterFormValues, string>
>;

const USERNAME_PATTERN = /^[A-Za-z0-9._-]+$/;
const MIN_FULL_NAME_LENGTH = 2;
const MIN_USERNAME_LENGTH = 3;
const MAX_USERNAME_LENGTH = 30;
const MIN_PASSWORD_LENGTH = 8;

export function validateFullName(fullName: string): string | undefined {
  const value = fullName.trim();
  if (!value) {
    return 'Please enter your full name.';
  }
  if (value.length < MIN_FULL_NAME_LENGTH) {
    return `Full name must be at least ${MIN_FULL_NAME_LENGTH} characters.`;
  }
  return undefined;
}

export function validateRegisterUsername(username: string): string | undefined {
  const value = username.trim();
  if (!value) {
    return 'Please choose a username.';
  }
  if (value.length < MIN_USERNAME_LENGTH) {
    return `Username must be at least ${MIN_USERNAME_LENGTH} characters.`;
  }
  if (value.length > MAX_USERNAME_LENGTH) {
    return `Username must be at most ${MAX_USERNAME_LENGTH} characters.`;
  }
  if (!USERNAME_PATTERN.test(value)) {
    return 'Usernames can only contain letters, numbers, dots, dashes and underscores.';
  }
  return undefined;
}

export function validateRegisterPassword(password: string): string | undefined {
  if (!password) {
    return 'Please create a password.';
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return undefined;
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string,
): string | undefined {
  if (!confirmPassword) {
    return 'Please re-enter your password.';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }
  return undefined;
}

export function validateRegisterForm(
  values: RegisterFormValues,
): RegisterFormErrors {
  const errors: RegisterFormErrors = {};

  const fullNameError = validateFullName(values.fullName);
  if (fullNameError) {
    errors.fullName = fullNameError;
  }

  const usernameError = validateRegisterUsername(values.username);
  if (usernameError) {
    errors.username = usernameError;
  }

  const passwordError = validateRegisterPassword(values.password);
  if (passwordError) {
    errors.password = passwordError;
  }

  const confirmPasswordError = validateConfirmPassword(
    values.password,
    values.confirmPassword,
  );
  if (confirmPasswordError) {
    errors.confirmPassword = confirmPasswordError;
  }

  return errors;
}

export function hasRegisterFormErrors(errors: RegisterFormErrors): boolean {
  return Object.values(errors).some(Boolean);
}
