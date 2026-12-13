import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { countriesApi } from '@/features/countries/api/countriesApi';
import { FavouritesScreen } from '@/features/favourites/screens/FavouritesScreen';
import { toggleWishlistPlace } from '@/features/places';
import type { MainTabScreenProps } from '@/navigation/types';
import { AppStore, createAppStore } from '@/store';
import { renderWithProviders } from '../../test/renderWithProviders';
import { mockResponse, SAMPLE_REST_COUNTRIES } from '../../test/testUtils';

const fetchMock = jest.fn();
let activeStore: AppStore | undefined;

function createMockFavouritesProps(): MainTabScreenProps<'Favourites'> {
  return {
    navigation: {
      navigate: jest.fn(),
      getParent: jest.fn(() => ({ navigate: jest.fn() })),
    } as unknown as MainTabScreenProps<'Favourites'>['navigation'],
    route: {
      key: 'Favourites-test',
      name: 'Favourites',
      params: undefined,
    },
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  fetchMock.mockResolvedValue(mockResponse({ body: SAMPLE_REST_COUNTRIES }));
});

afterEach(() => {
  if (activeStore) {
    activeStore.dispatch(countriesApi.util.resetApiState());
    activeStore = undefined;
  }
});

describe('FavouritesScreen Wishlist Places (RNTL)', () => {
  it('displays saved wishlist places, removes a place, and shows the empty state', async () => {
    const store = createAppStore();
    activeStore = store;

    store.dispatch(
      toggleWishlistPlace({
        id: 'LKA-sigiriya',
        countryCode: 'LKA',
        countryName: 'Sri Lanka',
        name: 'Sigiriya Rock Fortress',
        description: 'Ancient 5th-century rock citadel above lush jungle.',
        fallbackCountryImageCode: 'LKA',
      }),
    );

    await renderWithProviders(
      <FavouritesScreen {...createMockFavouritesProps()} />,
      { store, withNavigation: true },
    );

    // Switch to the Wishlist Places segment
    await fireEvent.press(screen.getByText('Wishlist Places (1)'));

    expect(screen.getByText('Sigiriya Rock Fortress')).toBeTruthy();
    expect(screen.getByText('Sri Lanka')).toBeTruthy();

    // Remove the wishlisted place
    await fireEvent.press(
      screen.getByLabelText('Remove Sigiriya Rock Fortress from wishlist'),
    );

    await waitFor(() => {
      expect(store.getState().wishlist.items).toHaveLength(0);
    });
    expect(screen.queryByText('Sigiriya Rock Fortress')).toBeNull();
    expect(screen.getByText('No wishlisted places yet')).toBeTruthy();
  });

  it('displays the empty state immediately when no places are wishlisted', async () => {
    const store = createAppStore();
    activeStore = store;

    await renderWithProviders(
      <FavouritesScreen {...createMockFavouritesProps()} />,
      { store, withNavigation: true },
    );

    await fireEvent.press(screen.getByText('Wishlist Places (0)'));

    expect(screen.getByText('No wishlisted places yet')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Explore destinations' }),
    ).toBeTruthy();
  });
});
