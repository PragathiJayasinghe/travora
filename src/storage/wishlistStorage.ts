import AsyncStorage from '@react-native-async-storage/async-storage';
import { VisitingPlace } from '@/features/places/types';

export const WISHLIST_STORAGE_KEY = '@travora/place_wishlist';

export async function loadWishlistPlaces(): Promise<VisitingPlace[]> {
  try {
    const raw = await AsyncStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is VisitingPlace =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as VisitingPlace).id === 'string' &&
        typeof (item as VisitingPlace).name === 'string' &&
        typeof (item as VisitingPlace).countryCode === 'string',
    );
  } catch {
    return [];
  }
}

export async function saveWishlistPlaces(
  places: VisitingPlace[],
): Promise<void> {
  try {
    await AsyncStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(places));
  } catch {
    // Non-fatal: Redux still reflects the latest in-memory wishlist.
  }
}
