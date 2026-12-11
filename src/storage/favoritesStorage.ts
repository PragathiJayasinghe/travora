import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_STORAGE_KEY = '@travora/favorite_countries';

/** Loads persisted favourite country `cca3` codes from AsyncStorage. */
export async function loadFavoriteIds(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    const unique = new Set<string>();
    for (const entry of parsed) {
      if (typeof entry === 'string' && entry.trim().length > 0) {
        unique.add(entry.trim().toUpperCase());
      }
    }
    return Array.from(unique);
  } catch {
    return [];
  }
}

/** Persists favourite country `cca3` codes to AsyncStorage. */
export async function saveFavoriteIds(ids: readonly string[]): Promise<void> {
  try {
    const unique = Array.from(new Set(ids));
    await AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(unique));
  } catch {
    // Non-fatal: in-memory Redux state remains intact.
  }
}
