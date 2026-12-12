import { RegionName } from '@/features/countries/types/country.types';

export type DistanceUnit = 'metric' | 'imperial';

export interface UserPreferences {
  homeRegion: RegionName | null;
  profileAvatarUri: string | null;
  darkMode: boolean;
  offlineCountriesEnabled: boolean;
  offlineCountriesCount: number;
  journalRemindersEnabled: boolean;
  reminderNotificationId: string | null;
  distanceUnit: DistanceUnit;
}

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  homeRegion: null,
  profileAvatarUri: null,
  darkMode: false,
  offlineCountriesEnabled: false,
  offlineCountriesCount: 0,
  journalRemindersEnabled: false,
  reminderNotificationId: null,
  distanceUnit: 'metric',
};
