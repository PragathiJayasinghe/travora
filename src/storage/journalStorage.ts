import AsyncStorage from '@react-native-async-storage/async-storage';

const JOURNAL_STORAGE_KEY = '@travora/journal_entries';

export interface JournalEntry {
  id: string;
  cca3: string;
  note: string;
  photoUri?: string | null;
  location?: string;
  createdAt: string;
  updatedAt: string;
}

export type JournalEntriesByCountry = Record<string, JournalEntry[]>;

/**
 * Loads persisted personal journal entries independently of favourite status.
 * Removing a country from favourites never deletes its stored journal entries.
 */
export async function loadJournalEntries(): Promise<JournalEntriesByCountry> {
  try {
    const raw = await AsyncStorage.getItem(JOURNAL_STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    return parsed as JournalEntriesByCountry;
  } catch {
    return {};
  }
}

export async function saveJournalEntries(
  entriesByCountry: JournalEntriesByCountry,
): Promise<void> {
  try {
    await AsyncStorage.setItem(
      JOURNAL_STORAGE_KEY,
      JSON.stringify(entriesByCountry),
    );
  } catch {
    // Non-fatal: in-memory Redux state remains intact.
  }
}
