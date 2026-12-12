import React, { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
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
import { AllJournalsScreen } from '@/features/journal/screens/AllJournalsScreen';
import { TravelJournalScreen } from '@/features/journal/screens/TravelJournalScreen';
import { hydrateWishlist } from '@/features/places/store/wishlistSlice';
import { EditProfileScreen } from '@/features/profile/screens/EditProfileScreen';
import { hydratePreferences } from '@/features/profile/store/preferencesSlice';
import { OnboardingScreen } from '@/features/onboarding';
import {
  clearJournalDraft,
  loadJournalDraft,
} from '@/storage/journalDraftStorage';
import {
  hasCompletedOnboarding,
  setOnboardingCompleted,
} from '@/storage/onboardingStorage';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme';
import { MainTabs } from './MainTabs';
import type { RootStackParamList, RootStackScreenProps } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Flow: Onboarding (first launch only) → Login → MainTabs (Explore / Search /
 * Favourites / Profile) + CountryDetails.
 */
export const RootNavigator: React.FC = () => {
  const dispatch = useAppDispatch();
  const { colors } = useAppTheme();
  const { isAuthenticated, isRestoring } = useAppSelector(selectAuth);
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);
  const [pendingJournalRecovery, setPendingJournalRecovery] = useState<{
    cca3: string;
    editEntryId?: string;
    recoveredPhotoUri: string;
  } | null>(null);
  const [checkedPendingImage, setCheckedPendingImage] = useState(
    Platform.OS !== 'android',
  );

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
    dispatch(hydrateWishlist());
    dispatch(hydratePreferences());

    // Recover picked photo if Android killed Expo Go while Gallery/Camera was open.
    if (Platform.OS === 'android') {
      Promise.all([
        ImagePicker.getPendingResultAsync().catch(() => []),
        loadJournalDraft(),
      ])
        .then(([pending, draft]) => {
          if (!isMounted) {
            return;
          }
          const firstResult = Array.isArray(pending) ? pending[0] : pending;
          const recoveredUri =
            firstResult &&
            'canceled' in firstResult &&
            !firstResult.canceled &&
            firstResult.assets?.[0]?.uri
              ? firstResult.assets[0].uri
              : null;

          if (recoveredUri && draft?.cca3) {
            setPendingJournalRecovery({
              cca3: draft.cca3,
              editEntryId: draft.editingEntryId,
              recoveredPhotoUri: recoveredUri,
            });
          } else if (draft) {
            clearJournalDraft();
          }
        })
        .finally(() => {
          if (isMounted) {
            setCheckedPendingImage(true);
          }
        });
    }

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

  if (onboardingDone === null || isRestoring || !checkedPendingImage) {
    return <LoadingIndicator fullScreen message="Preparing Travora..." />;
  }

  const initialRouteName: keyof RootStackParamList = isAuthenticated
    ? pendingJournalRecovery
      ? 'TravelJournal'
      : 'MainTabs'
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
          <Stack.Screen name="AllJournals" component={AllJournalsScreen} />
          <Stack.Screen name="EditProfile" component={EditProfileScreen} />
          <Stack.Screen
            name="TravelJournal"
            component={TravelJournalScreen}
            initialParams={pendingJournalRecovery ?? undefined}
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
