import React, { useCallback, useRef, useState } from 'react';
import { Keyboard, StyleSheet, TextInputInstance, View } from 'react-native';
import {
  AppText,
  AppTextInput,
  BodyText,
  Divider,
  PasswordInput,
  PrimaryButton,
  ScreenContainer,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { spacing } from '@/theme';
import { AuthBrandHeader } from '../components/AuthBrandHeader';
import { FormErrorBanner } from '../components/FormErrorBanner';
import { InlineLink } from '../components/InlineLink';
import { clearAuthError, loginUser, selectAuth } from '../store/authSlice';
import { LoginCredentials } from '../types';
import {
  hasFormErrors,
  LoginFormErrors,
  validateLoginForm,
} from '../validation/loginValidation';

type LoginScreenProps = RootStackScreenProps<'Login'>;

export const LoginScreen: React.FC<LoginScreenProps> = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { isSubmitting, error: authError } = useAppSelector(selectAuth);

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
    },
    [authError, dispatch, hasAttemptedSubmit],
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
      loginUser({ identifier: values.identifier.trim(), password: values.password }),
    );
  }, [dispatch, isSubmitting, values]);

  const handleForgotPassword = useCallback(() => {
    dispatch(clearAuthError());
    navigation.navigate('ForgotPassword');
  }, [dispatch, navigation]);

  const handleCreateAccount = useCallback(() => {
    dispatch(clearAuthError());
    navigation.navigate('Register');
  }, [dispatch, navigation]);

  return (
    <ScreenContainer
      scrollable
      keyboardAvoiding
      edges={['top', 'bottom', 'left', 'right']}
      contentContainerStyle={styles.content}
      testID="login-screen"
    >
      <AuthBrandHeader />

      <View style={styles.welcome}>
        <AppText variant="display" accessibilityRole="header">
          Welcome back!
        </AppText>
        <BodyText style={styles.description}>
          Sign in to continue exploring the world and access your saved
          destinations and personal travel journal.
        </BodyText>
      </View>

      <View style={styles.form}>
        <FormErrorBanner message={authError} />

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
      </View>

      {/* Flexible spacer keeps the footer at the bottom on tall screens */}
      <View style={styles.spacer} />

      <View style={styles.footer}>
        <Divider spacingSize="lg" />
        <View style={styles.footerRow}>
          <BodyText small>New to Travora? </BodyText>
          <InlineLink
            label="Create an account"
            onPress={handleCreateAccount}
            disabled={isSubmitting}
            testID="login-create-account-link"
          />
        </View>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.xl,
  },
  welcome: {
    marginTop: spacing['2xl'],
  },
  description: {
    marginTop: spacing.sm,
  },
  form: {
    marginTop: spacing['2xl'],
    gap: spacing.lg,
  },
  submitButton: {
    marginTop: spacing.sm,
  },
  spacer: {
    flexGrow: 1,
    minHeight: spacing.xl,
  },
  footer: {
    paddingBottom: spacing.sm,
  },
  footerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
