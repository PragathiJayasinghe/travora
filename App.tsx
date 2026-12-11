import React, { useCallback, useEffect, useState } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoadingIndicator } from '@/components';
import { OnboardingScreen } from '@/features/onboarding';
import { useAppFonts } from '@/hooks/useAppFonts';
import { AuthEntryPlaceholder } from '@/screens/AuthEntryPlaceholder';
import {
  hasCompletedOnboarding,
  resetOnboardingStatus,
  setOnboardingCompleted,
} from '@/storage/onboardingStorage';

function App(): React.ReactElement {
  const { fontsLoaded } = useAppFonts();
  const [onboardingChecked, setOnboardingChecked] = useState(false);
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);

  useEffect(() => {
    let isMounted = true;

    hasCompletedOnboarding().then((completed) => {
      if (isMounted) {
        setIsOnboardingComplete(completed);
        setOnboardingChecked(true);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleOnboardingComplete = useCallback(async () => {
    await setOnboardingCompleted();
    setIsOnboardingComplete(true);
  }, []);

  const handleReplayOnboarding = useCallback(async () => {
    await resetOnboardingStatus();
    setIsOnboardingComplete(false);
  }, []);

  const isReady = fontsLoaded && onboardingChecked;

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      {!isReady ? (
        <LoadingIndicator fullScreen message="Preparing Travora..." />
      ) : isOnboardingComplete ? (
        <AuthEntryPlaceholder onReplayOnboarding={handleReplayOnboarding} />
      ) : (
        <OnboardingScreen onComplete={handleOnboardingComplete} />
      )}
    </SafeAreaProvider>
  );
}

export default App;
