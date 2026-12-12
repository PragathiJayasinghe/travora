import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  loadWishlistPlaces,
  saveWishlistPlaces,
} from '@/storage/wishlistStorage';
import { VisitingPlace } from '../types';

export interface WishlistState {
  items: VisitingPlace[];
  hydrated: boolean;
}

const initialState: WishlistState = {
  items: [],
  hydrated: false,
};

type StateWithWishlist = { wishlist: WishlistState };

export const hydrateWishlist = createAsyncThunk<VisitingPlace[]>(
  'wishlist/hydrate',
  async () => loadWishlistPlaces(),
);

export const toggleWishlistPlaceAndPersist = createAsyncThunk<
  void,
  VisitingPlace,
  { state: StateWithWishlist }
>('wishlist/toggleAndPersist', async (place, { dispatch, getState }) => {
  dispatch(toggleWishlistPlace(place));
  await saveWishlistPlaces(getState().wishlist.items);
});

export const removeWishlistPlaceAndPersist = createAsyncThunk<
  void,
  string,
  { state: StateWithWishlist }
>('wishlist/removeAndPersist', async (placeId, { dispatch, getState }) => {
  dispatch(removeWishlistPlace(placeId));
  await saveWishlistPlaces(getState().wishlist.items);
});

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleWishlistPlace(state, action: PayloadAction<VisitingPlace>) {
      const place = action.payload;
      const exists = state.items.some((item) => item.id === place.id);
      if (exists) {
        state.items = state.items.filter((item) => item.id !== place.id);
      } else {
        state.items.unshift({
          ...place,
          savedAt: place.savedAt ?? new Date().toISOString(),
        });
      }
    },
    removeWishlistPlace(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder.addCase(hydrateWishlist.fulfilled, (state, action) => {
      state.items = action.payload;
      state.hydrated = true;
    });
  },
});

export const { toggleWishlistPlace, removeWishlistPlace } =
  wishlistSlice.actions;
export const wishlistReducer = wishlistSlice.reducer;

export const selectWishlistPlaces = (
  state: StateWithWishlist,
): VisitingPlace[] => state.wishlist.items;

export const selectWishlistCount = (state: StateWithWishlist): number =>
  state.wishlist.items.length;

export const selectIsPlaceWishlisted = (
  state: StateWithWishlist,
  placeId: string,
): boolean => state.wishlist.items.some((item) => item.id === placeId);
