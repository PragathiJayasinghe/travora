import React, { useCallback, useRef, useState } from 'react';
import { Keyboard, StyleSheet, TextInputInstance } from 'react-native';
import { AppTextInput, PasswordInput, PrimaryButton } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';
import { AuthScreenLayout } from '../components/AuthScreenLayout';
import { FormStatusBanner } from '../components/FormStatusBanner';
import { InlineLink } from '../components/InlineLink';
import {
  clearAuthError,
  clearRegistrationNotice,
  loginUser,
  selectAuth,
} from '../store/authSlice';
import { LoginCredentials } from '../types';
import {
  hasFormErrors,
  LoginFormErrors,
  validateLoginForm,
} from '../validation/loginValidation';

type LoginScreenProps = RootStackScreenProps<'Login'>;

export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const {
    isSubmitting,
    error: authError,
    registrationNotice,
  } = useAppSelector(selectAuth);

  const [values, setValues] = useState<LoginCredentials>({
    identifier: '',
    password: '',
  });
  const [fieldErrors, setFieldErrors] = useState<LoginFormErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  const passwordRef = useRef<TextInputInstance>(null);

  const handleChange = useCallback(
    (field: keyof LoginCredentials) => (text: string) => {
      setValues((prev) => {
        const next = { ...prev, [field]: text };
        // Re-validate live only after the first submit attempt.
        if (hasAttemptedSubmit) {
          setFieldErrors(validateLoginForm(next));
        }
        return next;
      });
      if (authError) {
        dispatch(clearAuthError());
      }
      if (registrationNotice) {
        dispatch(clearRegistrationNotice());
      }
    },
    [authError, dispatch, hasAttemptedSubmit, registrationNotice],
  );

  const handleSubmit = useCallback(async () => {
    if (isSubmitting) {
      return;
    }

    setHasAttemptedSubmit(true);
    const errors = validateLoginForm(values);
    setFieldErrors(errors);

    if (hasFormErrors(errors)) {
      return;
    }

    Keyboard.dismiss();
    // On success the root navigator switches to the main app automatically.
    await dispatch(
      loginUser({
        identifier: values.identifier.trim(),
        password: values.password,
      }),
    );
  }, [dispatch, isSubmitting, values]);

  const handleForgotPassword = useCallback(() => {
    dispatch(clearAuthError());
    dispatch(clearRegistrationNotice());
    navigation.navigate('ForgotPassword');
  }, [dispatch, navigation]);

  const handleCreateAccount = useCallback(() => {
    dispatch(clearAuthError());
    dispatch(clearRegistrationNotice());
    navigation.navigate('Register');
  }, [dispatch, navigation]);

  return (
    <AuthScreenLayout
      title="Welcome back!"
      description="Sign in to continue exploring the world and access your saved destinations and personal travel journal."
      footerPrompt="New to Travora?"
      footerActionLabel="Create an account"
      onFooterActionPress={handleCreateAccount}
      footerDisabled={isSubmitting}
      footerActionTestID="login-create-account-link"
      testID="login-screen"
    >
      <FormStatusBanner
        message={registrationNotice}
        variant="success"
        testID="login-registration-notice"
      />

      <FormStatusBanner
        message={authError}
        variant="error"
        testID="login-error-banner"
      />

      <AppTextInput
        label="Email or username"
        placeholder="Enter your email or username"
        leadingIcon="user"
        value={values.identifier}
        onChangeText={handleChange('identifier')}
        error={fieldErrors.identifier}
        helperText="Use your Travora username or the email linked to your account."
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
        textContentType="username"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordRef.current?.focus()}
        editable={!isSubmitting}
        testID="login-identifier-input"
      />

      <PasswordInput
        ref={passwordRef}
        label="Password"
        placeholder="Enter your password"
        labelAccessory={
          <InlineLink
            label="Forgot password?"
            onPress={handleForgotPassword}
            disabled={isSubmitting}
            testID="login-forgot-password-link"
          />
        }
        value={values.password}
        onChangeText={handleChange('password')}
        error={fieldErrors.password}
        autoComplete="password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={handleSubmit}
        editable={!isSubmitting}
        testID="login-password-input"
      />

      <PrimaryButton
        label="Sign In"
        size="lg"
        fullWidth
        loading={isSubmitting}
        disabled={isSubmitting}
        onPress={handleSubmit}
        accessibilityHint="Signs you in to Travora"
        testID="login-submit-button"
        style={styles.submitButton}
      />
    </AuthScreenLayout>
  );
};

const styles = StyleSheet.create({
  submitButton: {
    marginTop: spacing.xs,
  },
});
