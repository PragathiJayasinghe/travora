import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface FavoritesState {
  /** ISO 3166-1 alpha-3 country codes (`cca3`) saved as favourites. */
  ids: string[];
}

export const initialFavoritesState: FavoritesState = {
  ids: [],
};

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
});

export const { toggleFavorite, clearFavorites } = favoritesSlice.actions;
export const favoritesReducer = favoritesSlice.reducer;

type StateWithFavorites = { favorites: FavoritesState };

export const selectFavoriteIds = (state: StateWithFavorites) =>
  state.favorites.ids;

export const selectIsFavorite = (
  state: StateWithFavorites,
  cca3: string,
): boolean => state.favorites.ids.includes(cca3);
