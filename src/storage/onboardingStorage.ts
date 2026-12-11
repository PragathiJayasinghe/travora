import AsyncStorage from '@react-native-async-storage/async-storage';

const ONBOARDING_COMPLETED_KEY = '@travora/onboarding_completed';

/**
 * Returns true if the user has already completed onboarding on this device.
 */
export async function hasCompletedOnboarding(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(ONBOARDING_COMPLETED_KEY);
    return value === 'true';
  } catch {
    return false;
  }
}

/**
 * Persists that the user has completed onboarding.
 */
export async function setOnboardingCompleted(): Promise<void> {
  try {
    await AsyncStorage.setItem(ONBOARDING_COMPLETED_KEY, 'true');
  } catch {
    // Non-fatal: onboarding will simply show again on next launch if storage fails.
  }
}

/**
 * Clears the stored onboarding completion flag (useful for development/testing).
 */
export async function resetOnboardingStatus(): Promise<void> {
  try {
    await AsyncStorage.removeItem(ONBOARDING_COMPLETED_KEY);
  } catch {
    // Ignore storage errors on reset.
  }
}
