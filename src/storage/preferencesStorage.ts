import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEFAULT_USER_PREFERENCES,
  UserPreferences,
} from '@/features/profile/types/preferences.types';

const PREFERENCES_STORAGE_KEY = '@travora/user_preferences';

export async function loadUserPreferences(): Promise<UserPreferences> {
  try {
    const raw = await AsyncStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_USER_PREFERENCES;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return DEFAULT_USER_PREFERENCES;
    }
    const data = parsed as Partial<UserPreferences>;
    return {
      homeRegion: data.homeRegion ?? null,
      profileAvatarUri:
        typeof data.profileAvatarUri === 'string' &&
        data.profileAvatarUri.length > 0
          ? data.profileAvatarUri
          : null,
      darkMode: Boolean(data.darkMode),
      offlineCountriesEnabled: Boolean(data.offlineCountriesEnabled),
      offlineCountriesCount:
        typeof data.offlineCountriesCount === 'number'
          ? data.offlineCountriesCount
          : 0,
      journalRemindersEnabled: Boolean(data.journalRemindersEnabled),
      reminderNotificationId: data.reminderNotificationId ?? null,
      distanceUnit: data.distanceUnit === 'imperial' ? 'imperial' : 'metric',
    };
  } catch {
    return DEFAULT_USER_PREFERENCES;
  }
}

export async function saveUserPreferences(
  preferences: UserPreferences,
): Promise<void> {
  try {
    await AsyncStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify(preferences),
    );
  } catch {
    // Non-fatal: in-memory Redux state remains intact.
  }
}
