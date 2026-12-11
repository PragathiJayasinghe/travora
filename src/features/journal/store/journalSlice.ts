import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  JournalEntriesByCountry,
  JournalEntry,
  loadJournalEntries,
  saveJournalEntries,
} from '@/storage/journalStorage';

export interface JournalState {
  entriesByCountry: JournalEntriesByCountry;
  hydrated: boolean;
}

export const initialJournalState: JournalState = {
  entriesByCountry: {},
  hydrated: false,
};

type StateWithJournal = { journal: JournalState };

export const hydrateJournal = createAsyncThunk<JournalEntriesByCountry>(
  'journal/hydrate',
  async () => loadJournalEntries(),
);

export const saveJournalEntryAndPersist = createAsyncThunk<
  void,
  JournalEntry,
  { state: StateWithJournal }
>('journal/saveAndPersist', async (entry, { dispatch, getState }) => {
  dispatch(upsertJournalEntry(entry));
  await saveJournalEntries(getState().journal.entriesByCountry);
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
  },
  extraReducers: (builder) => {
    builder.addCase(hydrateJournal.fulfilled, (state, action) => {
      state.entriesByCountry = action.payload;
      state.hydrated = true;
    });
  },
});

export const { upsertJournalEntry, deleteJournalEntry } = journalSlice.actions;
export const journalReducer = journalSlice.reducer;

export const selectJournalEntriesByCountry = (state: StateWithJournal) =>
  state.journal.entriesByCountry;

export const selectJournalCountForCountry = (
  state: StateWithJournal,
  cca3: string,
): number => state.journal.entriesByCountry[cca3]?.length ?? 0;
