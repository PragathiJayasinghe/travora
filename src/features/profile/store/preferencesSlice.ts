import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Country, RegionName } from '@/features/countries/types/country.types';
import {
  clearOfflineCountries,
  saveOfflineCountries,
} from '@/storage/offlineCountriesStorage';
import {
  loadUserPreferences,
  saveUserPreferences,
} from '@/storage/preferencesStorage';
import {
  deleteManagedProfileAvatar,
  persistProfileAvatar,
} from '../services/profilePhotoStorage';
import {
  cancelJournalReminder,
  enableJournalReminder,
} from '../services/reminderNotifications';
import {
  DEFAULT_USER_PREFERENCES,
  DistanceUnit,
  UserPreferences,
} from '../types/preferences.types';

export interface PreferencesState extends UserPreferences {
  hydrated: boolean;
  isUpdatingOffline: boolean;
  isUpdatingReminders: boolean;
  /** True when country screens are currently displaying cached offline data. */
  isUsingOfflineCache: boolean;
}

export const initialPreferencesState: PreferencesState = {
  ...DEFAULT_USER_PREFERENCES,
  hydrated: false,
  isUpdatingOffline: false,
  isUpdatingReminders: false,
  isUsingOfflineCache: false,
};

type StateWithPreferences = { preferences: PreferencesState };

function extractPreferences(state: PreferencesState): UserPreferences {
  return {
    homeRegion: state.homeRegion,
    profileAvatarUri: state.profileAvatarUri,
    darkMode: state.darkMode,
    offlineCountriesEnabled: state.offlineCountriesEnabled,
    offlineCountriesCount: state.offlineCountriesCount,
    journalRemindersEnabled: state.journalRemindersEnabled,
    reminderNotificationId: state.reminderNotificationId,
    distanceUnit: state.distanceUnit,
  };
}

export const hydratePreferences = createAsyncThunk<UserPreferences>(
  'preferences/hydrate',
  async () => loadUserPreferences(),
);

export const updateHomeRegion = createAsyncThunk<
  void,
  RegionName | null,
  { state: StateWithPreferences }
>('preferences/updateHomeRegion', async (region, { dispatch, getState }) => {
  dispatch(setHomeRegion(region));
  await saveUserPreferences(extractPreferences(getState().preferences));
});

export const updateProfileAvatar = createAsyncThunk<
  string | null,
  string | null,
  { state: StateWithPreferences; rejectValue: string }
>(
  'preferences/updateProfileAvatar',
  async (sourceUri, { dispatch, getState, rejectWithValue }) => {
    try {
      const previousUri = getState().preferences.profileAvatarUri;
      const persistedUri = sourceUri
        ? await persistProfileAvatar(sourceUri)
        : null;

      dispatch(setProfileAvatarUri(persistedUri));
      await saveUserPreferences(extractPreferences(getState().preferences));

      if (previousUri && previousUri !== persistedUri) {
        await deleteManagedProfileAvatar(previousUri);
      }

      return persistedUri;
    } catch {
      return rejectWithValue(
        'Could not save your profile photo. Please try again.',
      );
    }
  },
);

export const updateDarkMode = createAsyncThunk<
  void,
  boolean,
  { state: StateWithPreferences }
>('preferences/updateDarkMode', async (enabled, { dispatch, getState }) => {
  dispatch(setDarkMode(enabled));
  await saveUserPreferences(extractPreferences(getState().preferences));
});

export const updateDistanceUnit = createAsyncThunk<
  void,
  DistanceUnit,
  { state: StateWithPreferences }
>('preferences/updateDistanceUnit', async (unit, { dispatch, getState }) => {
  dispatch(setDistanceUnit(unit));
  await saveUserPreferences(extractPreferences(getState().preferences));
});

export const enableOfflineCountryData = createAsyncThunk<
  number,
  readonly Country[],
  { state: StateWithPreferences; rejectValue: string }
>(
  'preferences/enableOffline',
  async (countries, { dispatch, getState, rejectWithValue }) => {
    try {
      if (countries.length === 0) {
        return rejectWithValue(
          'No country data available to save right now. Please try again.',
        );
      }
      const count = await saveOfflineCountries(countries);
      dispatch(setOfflineState({ enabled: true, count }));
      await saveUserPreferences(extractPreferences(getState().preferences));
      return count;
    } catch {
      return rejectWithValue(
        'Could not save offline country information. Please try again.',
      );
    }
  },
);

export const disableOfflineCountryData = createAsyncThunk<
  void,
  void,
  { state: StateWithPreferences }
>('preferences/disableOffline', async (_, { dispatch, getState }) => {
  await clearOfflineCountries();
  dispatch(setOfflineState({ enabled: false, count: 0 }));
  await saveUserPreferences(extractPreferences(getState().preferences));
});

export const setJournalRemindersPreference = createAsyncThunk<
  { granted: boolean; enabled: boolean },
  boolean,
  { state: StateWithPreferences }
>('preferences/setJournalReminders', async (enable, { dispatch, getState }) => {
  const existingId = getState().preferences.reminderNotificationId;

  if (!enable) {
    await cancelJournalReminder(existingId);
    dispatch(setRemindersState({ enabled: false, notificationId: null }));
    await saveUserPreferences(extractPreferences(getState().preferences));
    return { granted: true, enabled: false };
  }

  const result = await enableJournalReminder(existingId);
  if (!result.granted) {
    dispatch(setRemindersState({ enabled: false, notificationId: null }));
    await saveUserPreferences(extractPreferences(getState().preferences));
    return { granted: false, enabled: false };
  }

  dispatch(
    setRemindersState({
      enabled: true,
      notificationId: result.notificationId,
    }),
  );
  await saveUserPreferences(extractPreferences(getState().preferences));
  return { granted: true, enabled: true };
});

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState: initialPreferencesState,
  reducers: {
    setHomeRegion: (state, action: PayloadAction<RegionName | null>) => {
      state.homeRegion = action.payload;
    },
    setProfileAvatarUri: (state, action: PayloadAction<string | null>) => {
      state.profileAvatarUri = action.payload;
    },
    setDarkMode: (state, action: PayloadAction<boolean>) => {
      state.darkMode = action.payload;
    },
    setDistanceUnit: (state, action: PayloadAction<DistanceUnit>) => {
      state.distanceUnit = action.payload;
    },
    setOfflineState: (
      state,
      action: PayloadAction<{ enabled: boolean; count: number }>,
    ) => {
      state.offlineCountriesEnabled = action.payload.enabled;
      state.offlineCountriesCount = action.payload.count;
    },
    setRemindersState: (
      state,
      action: PayloadAction<{ enabled: boolean; notificationId: string | null }>,
    ) => {
      state.journalRemindersEnabled = action.payload.enabled;
      state.reminderNotificationId = action.payload.notificationId;
    },
    setUsingOfflineCache: (state, action: PayloadAction<boolean>) => {
      state.isUsingOfflineCache = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydratePreferences.fulfilled, (state, action) => {
        state.homeRegion = action.payload.homeRegion;
        state.profileAvatarUri = action.payload.profileAvatarUri;
        state.darkMode = action.payload.darkMode;
        state.offlineCountriesEnabled = action.payload.offlineCountriesEnabled;
        state.offlineCountriesCount = action.payload.offlineCountriesCount;
        state.journalRemindersEnabled = action.payload.journalRemindersEnabled;
        state.reminderNotificationId = action.payload.reminderNotificationId;
        state.distanceUnit = action.payload.distanceUnit;
        state.hydrated = true;
      })
      .addCase(enableOfflineCountryData.pending, (state) => {
        state.isUpdatingOffline = true;
      })
      .addCase(enableOfflineCountryData.fulfilled, (state) => {
        state.isUpdatingOffline = false;
      })
      .addCase(enableOfflineCountryData.rejected, (state) => {
        state.isUpdatingOffline = false;
      })
      .addCase(disableOfflineCountryData.pending, (state) => {
        state.isUpdatingOffline = true;
      })
      .addCase(disableOfflineCountryData.fulfilled, (state) => {
        state.isUpdatingOffline = false;
      })
      .addCase(disableOfflineCountryData.rejected, (state) => {
        state.isUpdatingOffline = false;
      })
      .addCase(setJournalRemindersPreference.pending, (state) => {
        state.isUpdatingReminders = true;
      })
      .addCase(setJournalRemindersPreference.fulfilled, (state) => {
        state.isUpdatingReminders = false;
      })
      .addCase(setJournalRemindersPreference.rejected, (state) => {
        state.isUpdatingReminders = false;
      });
  },
});

export const {
  setHomeRegion,
  setProfileAvatarUri,
  setDarkMode,
  setDistanceUnit,
  setOfflineState,
  setRemindersState,
  setUsingOfflineCache,
} = preferencesSlice.actions;

export const preferencesReducer = preferencesSlice.reducer;

export const selectPreferences = (state: StateWithPreferences) =>
  state.preferences;

export const selectProfileAvatarUri = (state: StateWithPreferences) =>
  state.preferences.profileAvatarUri;

export const selectDarkMode = (state: StateWithPreferences) =>
  state.preferences.darkMode;

export const selectIsUsingOfflineCache = (state: StateWithPreferences) =>
  state.preferences.isUsingOfflineCache;
