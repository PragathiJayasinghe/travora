import React, { useCallback, useEffect, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoadingIndicator } from '@/components';
import {
  ForgotPasswordPlaceholderScreen,
  LoginScreen,
  RegisterPlaceholderScreen,
  restoreSession,
  selectAuth,
} from '@/features/auth';
import { HomePlaceholderScreen } from '@/features/home/screens/HomePlaceholderScreen';
import { OnboardingScreen } from '@/features/onboarding';
import {
  hasCompletedOnboarding,
  setOnboardingCompleted,
} from '@/storage/onboardingStorage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { colors } from '@/theme';
import type { RootStackParamList, RootStackScreenProps } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Flow: Onboarding (first launch only) → Login → Home.
 * Auth screens and app screens are rendered conditionally on Redux auth
 * state, so a successful sign-in switches to Home automatically and
 * signing out returns to Login.
 */
export const RootNavigator: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isAuthenticated, isRestoring } = useAppSelector(selectAuth);
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);

  useEffect(() => {
    let isMounted = true;
    hasCompletedOnboarding().then((completed) => {
      if (isMounted) {
        setOnboardingDone(completed);
      }
    });
    dispatch(restoreSession());
    return () => {
      isMounted = false;
    };
  }, [dispatch]);

  const renderOnboarding = useCallback(
    ({ navigation }: RootStackScreenProps<'Onboarding'>) => (
      <OnboardingScreen
        onComplete={async () => {
          await setOnboardingCompleted();
          setOnboardingDone(true);
          navigation.replace('Login');
        }}
      />
    ),
    [],
  );

  if (onboardingDone === null || isRestoring) {
    return <LoadingIndicator fullScreen message="Preparing Travora..." />;
  }

  const initialRouteName: keyof RootStackParamList = isAuthenticated
    ? 'Home'
    : onboardingDone
      ? 'Login'
      : 'Onboarding';

  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      {isAuthenticated ? (
        <Stack.Screen name="Home" component={HomePlaceholderScreen} />
      ) : (
        <>
          <Stack.Screen name="Onboarding">{renderOnboarding}</Stack.Screen>
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ animation: 'fade' }}
          />
          <Stack.Screen name="Register" component={RegisterPlaceholderScreen} />
          <Stack.Screen
            name="ForgotPassword"
            component={ForgotPasswordPlaceholderScreen}
          />
        </>
      )}
    </Stack.Navigator>
  );
};
