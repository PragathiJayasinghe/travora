export interface ChangePasswordValues {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export type ChangePasswordErrors = Partial<
  Record<keyof ChangePasswordValues, string>
>;

const MIN_PASSWORD_LENGTH = 8;

export function validateChangePasswordForm(
  values: ChangePasswordValues,
): ChangePasswordErrors {
  const errors: ChangePasswordErrors = {};

  if (!values.currentPassword) {
    errors.currentPassword = 'Please enter your current password.';
  }

  if (!values.newPassword) {
    errors.newPassword = 'Please enter a new password.';
  } else if (values.newPassword.length < MIN_PASSWORD_LENGTH) {
    errors.newPassword = `New password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  } else if (
    values.currentPassword &&
    values.newPassword === values.currentPassword
  ) {
    errors.newPassword =
      'New password must be different from your current password.';
  }

  if (!values.confirmNewPassword) {
    errors.confirmNewPassword = 'Please confirm your new password.';
  } else if (values.newPassword !== values.confirmNewPassword) {
    errors.confirmNewPassword = 'Passwords do not match.';
  }

  return errors;
}

export function hasChangePasswordErrors(errors: ChangePasswordErrors): boolean {
  return Object.values(errors).some(Boolean);
}
