import React, { useCallback, useRef, useState } from 'react';
import { Keyboard, StyleSheet, TextInputInstance } from 'react-native';
import {
  AppText,
  AppTextInput,
  CaptionText,
  PasswordInput,
  PrimaryButton,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';
import { AuthScreenLayout } from '../components/AuthScreenLayout';
import { FormStatusBanner } from '../components/FormStatusBanner';
import {
  clearRegistrationError,
  registerUser,
  selectAuth,
} from '../store/authSlice';
import { RegisterFormValues } from '../types';
import {
  hasRegisterFormErrors,
  RegisterFormErrors,
  validateRegisterForm,
} from '../validation/registerValidation';

type RegisterScreenProps = RootStackScreenProps<'Register'>;

export const RegisterScreen: React.FC<RegisterScreenProps> = ({
  navigation,
}) => {
  const dispatch = useAppDispatch();
  const { isRegistering, registrationError } = useAppSelector(selectAuth);

  const [values, setValues] = useState<RegisterFormValues>({
    fullName: '',
    username: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState<RegisterFormErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  const usernameRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const confirmPasswordRef = useRef<TextInputInstance>(null);

  const handleChange = useCallback(
    (field: keyof RegisterFormValues) => (text: string) => {
      setValues((prev) => {
        const next = { ...prev, [field]: text };
        if (hasAttemptedSubmit) {
          setFieldErrors(validateRegisterForm(next));
        }
        return next;
      });
      if (registrationError) {
        dispatch(clearRegistrationError());
      }
    },
    [dispatch, hasAttemptedSubmit, registrationError],
  );

  const handleGoToLogin = useCallback(() => {
    dispatch(clearRegistrationError());
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('Login');
    }
  }, [dispatch, navigation]);

  const handleSubmit = useCallback(async () => {
    if (isRegistering) {
      return;
    }

    setHasAttemptedSubmit(true);
    const errors = validateRegisterForm(values);
    setFieldErrors(errors);

    if (hasRegisterFormErrors(errors)) {
      return;
    }

    Keyboard.dismiss();

    const result = await dispatch(
      registerUser({
        fullName: values.fullName.trim(),
        username: values.username.trim(),
        password: values.password,
      }),
    );

    if (registerUser.fulfilled.match(result)) {
      navigation.navigate('Login');
    }
  }, [dispatch, isRegistering, navigation, values]);

  return (
    <AuthScreenLayout
      title="Create your account"
      description="Start exploring amazing destinations and keep your personal travel memories with Travora."
      showBackButton
      onBackPress={handleGoToLogin}
      footerPrompt="Already have an account?"
      footerActionLabel="Sign in"
      onFooterActionPress={handleGoToLogin}
      footerDisabled={isRegistering}
      footerActionTestID="register-sign-in-link"
      testID="register-screen"
    >
      <FormStatusBanner
        message={registrationError}
        variant="error"
        testID="register-error-banner"
      />

      <AppTextInput
        label="Full name"
        placeholder="Enter your full name"
        leadingIcon="user"
        value={values.fullName}
        onChangeText={handleChange('fullName')}
        error={fieldErrors.fullName}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => usernameRef.current?.focus()}
        editable={!isRegistering}
        testID="register-fullname-input"
      />

      <AppTextInput
        ref={usernameRef}
        label="Username"
        placeholder="Choose a username"
        leadingIcon="at-sign"
        value={values.username}
        onChangeText={handleChange('username')}
        error={fieldErrors.username}
        helperText="Letters, numbers, dots, dashes or underscores (3–30 chars)."
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
        textContentType="username"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
        editable={!isRegistering}
        testID="register-username-input"
      />

      <PasswordInput
        ref={passwordRef}
        label="Password"
        placeholder="Create a password"
        value={values.password}
        onChangeText={handleChange('password')}
        error={fieldErrors.password}
        helperText="Must be at least 8 characters."
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => confirmPasswordRef.current?.focus()}
        editable={!isRegistering}
        testID="register-password-input"
      />

      <PasswordInput
        ref={confirmPasswordRef}
        label="Confirm password"
        placeholder="Re-enter your password"
        value={values.confirmPassword}
        onChangeText={handleChange('confirmPassword')}
        error={fieldErrors.confirmPassword}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={handleSubmit}
        editable={!isRegistering}
        testID="register-confirm-password-input"
      />

      <CaptionText style={styles.terms}>
        By creating an account, you agree to our{' '}
        <AppText variant="caption" color="textPrimary">
          Terms of Service
        </AppText>{' '}
        and{' '}
        <AppText variant="caption" color="textPrimary">
          Privacy Policy
        </AppText>
        .
      </CaptionText>

      <PrimaryButton
        label="Create Account"
        size="lg"
        fullWidth
        loading={isRegistering}
        disabled={isRegistering}
        onPress={handleSubmit}
        accessibilityHint="Creates a simulated Travora account"
        testID="register-submit-button"
        style={styles.submitButton}
      />
    </AuthScreenLayout>
  );
};

const styles = StyleSheet.create({
  terms: {
    lineHeight: 18,
  },
  submitButton: {
    marginTop: spacing.xs,
  },
});
