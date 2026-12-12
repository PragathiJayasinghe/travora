import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import App from '../App';
import { countriesApi } from '@/features/countries/api/countriesApi';
import { mapWikipediaPagesToPlaces, placesApi } from '@/features/places';
import { WISHLIST_STORAGE_KEY } from '@/storage/wishlistStorage';
import { AppStore, createAppStore } from '@/store';
import {
  byTestId,
  EMILY_LOGIN_RESPONSE,
  flush,
  hasText,
  mockResponse,
  queryByTestId,
  SAMPLE_REST_COUNTRIES,
} from '../test/testUtils';

const mockedAsyncStorage = AsyncStorage as jest.Mocked<typeof AsyncStorage>;
const mockedSecureStore = SecureStore as jest.Mocked<typeof SecureStore>;
const fetchMock = jest.fn();

let tree: ReactTestRenderer.ReactTestRenderer | undefined;
let activeStore: AppStore | undefined;

const FRANCE_COUNTRY = {
  alpha3Code: 'FRA',
  alpha2Code: 'FR',
  name: 'France',
  nativeName: 'France',
  capital: 'Paris',
  region: 'Europe',
  subregion: 'Western Europe',
  population: 67391582,
  flags: { png: 'https://flagcdn.com/w320/fr.png' },
  languages: [{ name: 'French' }],
  currencies: [{ code: 'EUR', name: 'Euro', symbol: '€' }],
  timezones: ['UTC+01:00'],
};

const WIKI_FRANCE_RESPONSE = {
  query: {
    pages: {
      '101': {
        pageid: 101,
        index: 1,
        title: 'List of tourist attractions in France',
        extract: 'This is a list of attractions.',
      },
      '102': {
        pageid: 102,
        index: 2,
        title: 'Eiffel Tower',
        extract:
          'The Eiffel Tower is a wrought-iron lattice tower on the Champ de Mars in Paris, France.',
        thumbnail: {
          source: 'https://upload.wikimedia.org/eiffel.jpg',
          width: 600,
          height: 400,
        },
      },
      '103': {
        pageid: 103,
        index: 3,
        title: 'Louvre',
        extract:
          'The Louvre is a national art museum in Paris, France, and the most visited museum in the world.',
        thumbnail: {
          source: 'https://upload.wikimedia.org/louvre.jpg',
          width: 600,
          height: 400,
        },
      },
    },
  },
};

async function mountAuthenticatedApp(storedWishlist?: string | null) {
  mockedAsyncStorage.getItem.mockImplementation((key: string) => {
    if (key === '@travora/onboarding_completed') {
      return Promise.resolve('true');
    }
    if (key === WISHLIST_STORAGE_KEY) {
      return Promise.resolve(storedWishlist ?? null);
    }
    return Promise.resolve(null);
  });
  mockedSecureStore.getItemAsync.mockResolvedValue('stored-token');

  fetchMock.mockImplementation((input: string | Request) => {
    const url = typeof input === 'string' ? input : input.url;
    if (url.includes('dummyjson.com/auth/me')) {
      return Promise.resolve(mockResponse({ body: EMILY_LOGIN_RESPONSE }));
    }
    if (url.includes('apicountries.com/countries')) {
      return Promise.resolve(
        mockResponse({ body: [...SAMPLE_REST_COUNTRIES, FRANCE_COUNTRY] }),
      );
    }
    if (url.includes('apicountries.com/alpha/JPN')) {
      return Promise.resolve(mockResponse({ body: SAMPLE_REST_COUNTRIES[0] }));
    }
    if (url.includes('apicountries.com/alpha/FRA')) {
      return Promise.resolve(mockResponse({ body: FRANCE_COUNTRY }));
    }
    if (url.includes('en.wikipedia.org/w/api.php')) {
      return Promise.resolve(mockResponse({ body: WIKI_FRANCE_RESPONSE }));
    }
    return Promise.resolve(mockResponse({ status: 404, body: {} }));
  });

  const store = createAppStore();
  activeStore = store;
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<App store={store} />);
  });
  await flush(5);

  return { root: tree as ReactTestRenderer.ReactTestRenderer, store };
}

beforeEach(() => {
  jest.clearAllMocks();
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

afterEach(async () => {
  if (tree) {
    await ReactTestRenderer.act(async () => tree?.unmount());
    tree = undefined;
  }
  if (activeStore) {
    activeStore.dispatch(countriesApi.util.resetApiState());
    activeStore.dispatch(placesApi.util.resetApiState());
    activeStore = undefined;
  }
  await flush(1);
});

describe('Visiting Places & Wishlist', () => {
  it('filters out list/meta pages when mapping Wikipedia API results', () => {
    const mapped = mapWikipediaPagesToPlaces(WIKI_FRANCE_RESPONSE, {
      cca3: 'FRA',
      countryName: 'France',
      capital: 'Paris',
    });

    expect(mapped).toHaveLength(2);
    expect(mapped[0].name).toBe('Eiffel Tower');
    expect(mapped[0].imageUrl).toBe('https://upload.wikimedia.org/eiffel.jpg');
    expect(mapped[1].name).toBe('Louvre');
  });

  it('displays curated places on CountryDetails, adds to wishlist, and shows them in Favourites Places tab', async () => {
    const { root, store } = await mountAuthenticatedApp(null);

    // Open Japan from Home featured card
    const japanCard = root.root.findAll(
      (node) =>
        node.props.accessibilityLabel === 'Featured destination: Japan, Asia' &&
        node.props.onPress,
    )[0];
    await ReactTestRenderer.act(async () => {
      japanCard.props.onPress();
    });
    await flush(5);

    expect(queryByTestId(root, 'country-places-section')).not.toBeNull();
    expect(hasText(root, 'Mount Fuji & Lake Kawaguchi')).toBe(true);

    // Add Mount Fuji to wishlist
    await ReactTestRenderer.act(async () => {
      await byTestId(root, 'place-wishlist-btn-JPN-mount-fuji').props.onPress();
    });
    await flush(2);

    expect(store.getState().wishlist.items).toHaveLength(1);
    expect(store.getState().wishlist.items[0].id).toBe('JPN-mount-fuji');
    expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(
      WISHLIST_STORAGE_KEY,
      expect.stringContaining('Mount Fuji & Lake Kawaguchi'),
    );

    // Go back to tabs and switch to Favourites → Wishlist Places
    const backBtn = root.root.findAll(
      (node) => node.props.accessibilityLabel === 'Go back' && node.props.onPress,
    )[0];
    await ReactTestRenderer.act(async () => {
      backBtn.props.onPress();
    });
    await flush(2);

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'tab-favourites').props.onPress();
    });
    await flush(3);

    expect(hasText(root, 'Wishlist Places (1)')).toBe(true);

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'favourites-segment-places').props.onPress();
    });
    await flush(2);

    expect(queryByTestId(root, 'favourites-places-list')).not.toBeNull();
    expect(hasText(root, 'Mount Fuji & Lake Kawaguchi')).toBe(true);

    // Remove from wishlist inside Favourites → Wishlist Places
    await ReactTestRenderer.act(async () => {
      await byTestId(root, 'place-wishlist-btn-JPN-mount-fuji').props.onPress();
    });
    await flush(2);

    expect(store.getState().wishlist.items).toHaveLength(0);
    expect(hasText(root, 'No wishlisted places yet')).toBe(true);
  });

  it('fetches visiting places from Wikipedia for non-curated countries and restores persisted wishlist on restart', async () => {
    const savedPlace = [
      {
        id: 'wiki-102',
        countryCode: 'FRA',
        countryName: 'France',
        name: 'Eiffel Tower',
        description: 'Iconic lattice tower in Paris.',
        imageUrl: 'https://upload.wikimedia.org/eiffel.jpg',
      },
    ];

    const { root, store } = await mountAuthenticatedApp(
      JSON.stringify(savedPlace),
    );

    expect(store.getState().wishlist.items).toHaveLength(1);

    // Open Favourites → Places and verify persisted place appears immediately
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'tab-favourites').props.onPress();
    });
    await flush(3);

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'favourites-segment-places').props.onPress();
    });
    await flush(2);

    expect(hasText(root, 'Eiffel Tower')).toBe(true);

    // Open Explore, filter by Europe, open France CountryDetails, verify Wikipedia places load
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'tab-explore').props.onPress();
    });
    await flush(3);

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'region-chip-Europe').props.onPress();
    });
    await flush(2);

    const homeScreen = byTestId(root, 'home-screen');
    const franceCard = homeScreen.findAll(
      (node) =>
        node.props.accessibilityLabel === 'France, Europe' &&
        node.props.onPress,
    )[0];
    await ReactTestRenderer.act(async () => {
      franceCard.props.onPress();
    });
    await flush(5);

    expect(hasText(root, 'Eiffel Tower')).toBe(true);
    expect(hasText(root, 'Louvre')).toBe(true);
  });
});
