import React, { useCallback, useEffect, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoadingIndicator } from '@/components';
import {
  ForgotPasswordPlaceholderScreen,
  LoginScreen,
  RegisterScreen,
  restoreSession,
  selectAuth,
} from '@/features/auth';
import { CountryDetailsScreen } from '@/features/countries/screens/CountryDetailsScreen';
import { hydrateFavorites } from '@/features/countries/store/favoritesSlice';
import { hydrateJournal } from '@/features/journal/store/journalSlice';
import { TravelJournalScreen } from '@/features/journal/screens/TravelJournalScreen';
import { hydratePreferences } from '@/features/profile/store/preferencesSlice';
import { OnboardingScreen } from '@/features/onboarding';
import {
  hasCompletedOnboarding,
  setOnboardingCompleted,
} from '@/storage/onboardingStorage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { colors } from '@/theme';
import { MainTabs } from './MainTabs';
import type { RootStackParamList, RootStackScreenProps } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Flow: Onboarding (first launch only) → Login → MainTabs (Explore / Search /
 * Favourites / Profile) + CountryDetails.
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
    dispatch(hydrateFavorites());
    dispatch(hydrateJournal());
    dispatch(hydratePreferences());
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
    ? 'MainTabs'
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
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen
            name="CountryDetails"
            component={CountryDetailsScreen}
          />
          <Stack.Screen
            name="TravelJournal"
            component={TravelJournalScreen}
          />
        </>
      ) : (
        <>
          {!onboardingDone ? (
            <Stack.Screen name="Onboarding">{renderOnboarding}</Stack.Screen>
          ) : null}
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ animation: 'fade' }}
          />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen
            name="ForgotPassword"
            component={ForgotPasswordPlaceholderScreen}
          />
        </>
      )}
    </Stack.Navigator>
  );
};
