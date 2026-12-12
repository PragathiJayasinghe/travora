import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  JournalEntriesByCountry,
  JournalEntry,
  loadJournalEntries,
  saveJournalEntries,
} from '@/storage/journalStorage';
import {
  deletePhotoIfUnreferenced,
  persistJournalPhoto,
} from '../services/journalPhotoStorage';
import { generateJournalEntryId } from '../utils/journalFormatters';

export interface JournalState {
  entriesByCountry: JournalEntriesByCountry;
  hydrated: boolean;
  isSaving: boolean;
  error: string | null;
}

export const initialJournalState: JournalState = {
  entriesByCountry: {},
  hydrated: false,
  isSaving: false,
  error: null,
};

export interface SaveJournalEntryPayload {
  /** Existing entry ID when editing; omit when creating a new memory. */
  id?: string;
  cca3: string;
  note: string;
  location?: string;
  photoUri?: string | null;
}

type StateWithJournal = { journal: JournalState };

export const hydrateJournal = createAsyncThunk<JournalEntriesByCountry>(
  'journal/hydrate',
  async () => loadJournalEntries(),
);

export const saveJournalEntryAndPersist = createAsyncThunk<
  JournalEntry,
  SaveJournalEntryPayload,
  { state: StateWithJournal; rejectValue: string }
>(
  'journal/saveAndPersist',
  async (payload, { dispatch, getState, rejectWithValue }) => {
    try {
      const existingList =
        getState().journal.entriesByCountry[payload.cca3] ?? [];
      const existingEntry = payload.id
        ? existingList.find((item) => item.id === payload.id)
        : undefined;

      const previousPhotoUri = existingEntry?.photoUri ?? null;
      const persistedPhotoUri = payload.photoUri
        ? await persistJournalPhoto(payload.photoUri)
        : null;

      const now = new Date().toISOString();
      const entry: JournalEntry = {
        id: existingEntry?.id ?? generateJournalEntryId(),
        cca3: payload.cca3,
        note: payload.note.trim(),
        location: payload.location?.trim() || undefined,
        photoUri: persistedPhotoUri,
        createdAt: existingEntry?.createdAt ?? now,
        updatedAt: now,
      };

      dispatch(upsertJournalEntry(entry));
      const updatedEntries = getState().journal.entriesByCountry;
      await saveJournalEntries(updatedEntries);

      if (previousPhotoUri && previousPhotoUri !== persistedPhotoUri) {
        await deletePhotoIfUnreferenced(previousPhotoUri, updatedEntries);
      }

      return entry;
    } catch {
      return rejectWithValue(
        'Could not save your travel memory. Please try again.',
      );
    }
  },
  {
    condition: (_, { getState }) => !getState().journal.isSaving,
  },
);

export const deleteJournalEntryAndPersist = createAsyncThunk<
  void,
  { cca3: string; entryId: string },
  { state: StateWithJournal }
>('journal/deleteAndPersist', async ({ cca3, entryId }, { dispatch, getState }) => {
  const existing = (getState().journal.entriesByCountry[cca3] ?? []).find(
    (item) => item.id === entryId,
  );
  const removedPhotoUri = existing?.photoUri ?? null;

  dispatch(deleteJournalEntry({ cca3, entryId }));
  const updatedEntries = getState().journal.entriesByCountry;
  await saveJournalEntries(updatedEntries);

  if (removedPhotoUri) {
    await deletePhotoIfUnreferenced(removedPhotoUri, updatedEntries);
  }
});

const journalSlice = createSlice({
  name: 'journal',
  initialState: initialJournalState,
  reducers: {
    upsertJournalEntry: (state, action: PayloadAction<JournalEntry>) => {
      const entry = action.payload;
      const list = state.entriesByCountry[entry.cca3] ?? [];
      const existingIndex = list.findIndex((item) => item.id === entry.id);
      if (existingIndex >= 0) {
        list[existingIndex] = entry;
      } else {
        list.unshift(entry);
      }
      state.entriesByCountry[entry.cca3] = list;
    },
    deleteJournalEntry: (
      state,
      action: PayloadAction<{ cca3: string; entryId: string }>,
    ) => {
      const { cca3, entryId } = action.payload;
      const list = state.entriesByCountry[cca3];
      if (!list) {
        return;
      }
      state.entriesByCountry[cca3] = list.filter((item) => item.id !== entryId);
    },
    clearJournalError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateJournal.fulfilled, (state, action) => {
        state.entriesByCountry = action.payload;
        state.hydrated = true;
      })
      .addCase(saveJournalEntryAndPersist.pending, (state) => {
        state.isSaving = true;
        state.error = null;
      })
      .addCase(saveJournalEntryAndPersist.fulfilled, (state) => {
        state.isSaving = false;
      })
      .addCase(saveJournalEntryAndPersist.rejected, (state, action) => {
        state.isSaving = false;
        state.error =
          action.payload ?? 'Could not save your travel memory. Please try again.';
      });
  },
});

export const { upsertJournalEntry, deleteJournalEntry, clearJournalError } =
  journalSlice.actions;
export const journalReducer = journalSlice.reducer;

const EMPTY_ENTRIES: readonly JournalEntry[] = [];

export const selectJournalEntriesByCountry = (state: StateWithJournal) =>
  state.journal.entriesByCountry;

export const selectJournalEntriesForCountry = (
  state: StateWithJournal,
  cca3: string,
): readonly JournalEntry[] =>
  state.journal.entriesByCountry[cca3] ?? EMPTY_ENTRIES;

export const selectJournalCountForCountry = (
  state: StateWithJournal,
  cca3: string,
): number => state.journal.entriesByCountry[cca3]?.length ?? 0;

export const selectJournalIsSaving = (state: StateWithJournal) =>
  state.journal.isSaving;

export const selectJournalError = (state: StateWithJournal) =>
  state.journal.error;
