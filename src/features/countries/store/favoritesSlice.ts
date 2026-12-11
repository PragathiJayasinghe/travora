import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  loadFavoriteIds,
  saveFavoriteIds,
} from '@/storage/favoritesStorage';

export interface FavoritesState {
  /** ISO 3166-1 alpha-3 country codes (`cca3`) saved as favourites. */
  ids: string[];
  hydrated: boolean;
}

export const initialFavoritesState: FavoritesState = {
  ids: [],
  hydrated: false,
};

type StateWithFavorites = { favorites: FavoritesState };

export const hydrateFavorites = createAsyncThunk<string[]>(
  'favorites/hydrate',
  async () => loadFavoriteIds(),
);

export const toggleFavoriteAndPersist = createAsyncThunk<
  void,
  string,
  { state: StateWithFavorites }
>('favorites/toggleAndPersist', async (cca3, { dispatch, getState }) => {
  dispatch(toggleFavorite(cca3));
  await saveFavoriteIds(getState().favorites.ids);
});

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState: initialFavoritesState,
  reducers: {
    toggleFavorite: (state, action: PayloadAction<string>) => {
      const code = action.payload;
      const index = state.ids.indexOf(code);
      if (index >= 0) {
        state.ids.splice(index, 1);
      } else {
        state.ids.push(code);
      }
    },
    clearFavorites: (state) => {
      state.ids = [];
    },
  },
  extraReducers: (builder) => {
    builder.addCase(hydrateFavorites.fulfilled, (state, action) => {
      state.ids = action.payload;
      state.hydrated = true;
    });
  },
});

export const { toggleFavorite, clearFavorites } = favoritesSlice.actions;
export const favoritesReducer = favoritesSlice.reducer;

export const selectFavoriteIds = (state: StateWithFavorites) =>
  state.favorites.ids;

export const selectIsFavorite = (
  state: StateWithFavorites,
  cca3: string,
): boolean => state.favorites.ids.includes(cca3);
