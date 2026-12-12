import AsyncStorage from '@react-native-async-storage/async-storage';

const JOURNAL_DRAFT_KEY = '@travora/journal_draft';

export interface JournalDraft {
  cca3: string;
  note: string;
  location: string;
  editingEntryId?: string;
}

export async function saveJournalDraft(draft: JournalDraft): Promise<void> {
  try {
    await AsyncStorage.setItem(JOURNAL_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Non-fatal: best-effort recovery for Android process death during image picking.
  }
}

export async function loadJournalDraft(): Promise<JournalDraft | null> {
  try {
    const raw = await AsyncStorage.getItem(JOURNAL_DRAFT_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof (parsed as JournalDraft).cca3 !== 'string'
    ) {
      return null;
    }
    return parsed as JournalDraft;
  } catch {
    return null;
  }
}

export async function clearJournalDraft(): Promise<void> {
  try {
    await AsyncStorage.removeItem(JOURNAL_DRAFT_KEY);
  } catch {
    // Ignore cleanup errors.
  }
}
