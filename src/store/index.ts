import { configureStore } from '@reduxjs/toolkit';
import { authReducer } from '@/features/auth/store/authSlice';
import { countriesApi } from '@/features/countries/api/countriesApi';
import { favoritesReducer } from '@/features/countries/store/favoritesSlice';
import { journalReducer } from '@/features/journal/store/journalSlice';
import { placesApi } from '@/features/places/api/placesApi';
import { wishlistReducer } from '@/features/places/store/wishlistSlice';
import { preferencesReducer } from '@/features/profile/store/preferencesSlice';

export function createAppStore() {
  return configureStore({
    reducer: {
      auth: authReducer,
      favorites: favoritesReducer,
      journal: journalReducer,
      wishlist: wishlistReducer,
      preferences: preferencesReducer,
      [countriesApi.reducerPath]: countriesApi.reducer,
      [placesApi.reducerPath]: placesApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(
        countriesApi.middleware,
        placesApi.middleware,
      ),
  });
}

export const store = createAppStore();

export type AppStore = ReturnType<typeof createAppStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
