import AsyncStorage from '@react-native-async-storage/async-storage';
import { Country } from '@/features/countries/types/country.types';

const OFFLINE_COUNTRIES_KEY = '@travora/offline_countries_cache';

/**
 * Caches normalized country metadata locally for offline info access.
 * Remote flag/destination images are not cached by this helper.
 */
export async function saveOfflineCountries(
  countries: readonly Country[],
): Promise<number> {
  await AsyncStorage.setItem(OFFLINE_COUNTRIES_KEY, JSON.stringify(countries));
  return countries.length;
}

export async function loadOfflineCountries(): Promise<Country[]> {
  try {
    const raw = await AsyncStorage.getItem(OFFLINE_COUNTRIES_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Country[]) : [];
  } catch {
    return [];
  }
}

export async function clearOfflineCountries(): Promise<void> {
  try {
    await AsyncStorage.removeItem(OFFLINE_COUNTRIES_KEY);
  } catch {
    // Ignore storage cleanup errors.
  }
}
