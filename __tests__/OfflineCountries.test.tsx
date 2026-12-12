import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import App from '../App';
import {
  countriesApi,
  deduplicateAndSortCountries,
} from '@/features/countries/api/countriesApi';
import { placesApi } from '@/features/places';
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

const CACHED_COUNTRIES = deduplicateAndSortCountries(SAMPLE_REST_COUNTRIES);

let tree: ReactTestRenderer.ReactTestRenderer | undefined;
let activeStore: AppStore | undefined;

async function waitDebounce() {
  await ReactTestRenderer.act(async () => {
    await new Promise<void>((resolve) => setTimeout(resolve, 240));
  });
}

async function renderOfflineApp(options: {
  hasCache: boolean;
  isOffline: boolean;
  favorites?: string[];
}) {
  let offline = options.isOffline;

  mockedAsyncStorage.getItem.mockImplementation((key: string) => {
    if (key === '@travora/onboarding_completed') {
      return Promise.resolve('true');
    }
    if (key === '@travora/offline_countries_cache') {
      return Promise.resolve(
        options.hasCache ? JSON.stringify(CACHED_COUNTRIES) : null,
      );
    }
    if (key === '@travora/favorite_countries') {
      return Promise.resolve(
        options.favorites ? JSON.stringify(options.favorites) : null,
      );
    }
    if (key === '@travora/journal_entries') {
      return Promise.resolve(
        JSON.stringify({
          JPN: [
            {
              id: 'offline-mem-1',
              cca3: 'JPN',
              note: 'Offline accessible Kyoto memory',
              createdAt: '2026-10-14T10:00:00.000Z',
              updatedAt: '2026-10-14T10:00:00.000Z',
            },
          ],
        }),
      );
    }
    return Promise.resolve(null);
  });
  mockedSecureStore.getItemAsync.mockResolvedValue('stored-token');

  fetchMock.mockImplementation((input: string | Request) => {
    const url = typeof input === 'string' ? input : input.url;
    if (url.includes('dummyjson.com/auth/me')) {
      return Promise.resolve(mockResponse({ body: EMILY_LOGIN_RESPONSE }));
    }
    if (offline) {
      return Promise.reject(new TypeError('Network request failed'));
    }
    if (url.includes('apicountries.com/countries')) {
      return Promise.resolve(mockResponse({ body: SAMPLE_REST_COUNTRIES }));
    }
    if (url.includes('apicountries.com/alpha/')) {
      const code = url.split('/alpha/')[1].split('?')[0];
      const match = SAMPLE_REST_COUNTRIES.find((c) => c.alpha3Code === code);
      return Promise.resolve(
        mockResponse({ body: match ?? SAMPLE_REST_COUNTRIES[0] }),
      );
    }
    return Promise.resolve(mockResponse({ status: 404, body: {} }));
  });

  activeStore = createAppStore();
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<App store={activeStore} />);
  });
  await flush(5);

  return {
    root: tree as ReactTestRenderer.ReactTestRenderer,
    store: activeStore,
    setOnline: () => {
      offline = false;
    },
  };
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

describe('Offline Country Data Fallback', () => {
  it('shows ErrorState on first launch without internet and without cached data', async () => {
    const { root, store } = await renderOfflineApp({
      hasCache: false,
      isOffline: true,
    });

    expect(hasText(root, 'Unable to load destinations')).toBe(true);
    expect(store.getState().preferences.isUsingOfflineCache).toBe(false);
  });

  it('displays cached countries on Home, supports offline Search & empty results, and recovers when back online', async () => {
    const { root, store, setOnline } = await renderOfflineApp({
      hasCache: true,
      isOffline: true,
      favorites: ['JPN'],
    });

    // Home falls back to cached countries with OfflineBanner
    expect(store.getState().preferences.isUsingOfflineCache).toBe(true);
    expect(hasText(root, "You're offline. Showing cached country info.")).toBe(
      true,
    );
    expect(queryByTestId(root, 'featured-destination-card')).not.toBeNull();
    expect(queryByTestId(root, 'popular-country-card-JPN')).not.toBeNull();

    // Search filters cached countries offline + handles empty search cleanly
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'explore-search-trigger').props.onPress();
    });
    await flush(3);

    expect(hasText(root, "You're offline. Searching cached countries.")).toBe(
      true,
    );
    expect(hasText(root, '7 countries')).toBe(true);

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'discover-search-input').props.onChangeText('Atlantis');
    });
    await waitDebounce();
    expect(hasText(root, 'No countries found')).toBe(true);

    // Clear search and verify switching back online refreshes cache and clears OfflineBanner
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'discover-search-input').props.onChangeText('');
    });
    setOnline();
    const retryBtn = root.root.findAll(
      (node) => node.props.label === 'Retry' && node.props.onPress,
    )[0];
    await ReactTestRenderer.act(async () => {
      retryBtn.props.onPress();
    });
    await flush(5);

    expect(store.getState().preferences.isUsingOfflineCache).toBe(false);
    expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(
      '@travora/offline_countries_cache',
      expect.stringContaining('Japan'),
    );
  });

  it('loads Country Details, Favourites, and Travel Memories from cache while offline', async () => {
    const { root } = await renderOfflineApp({
      hasCache: true,
      isOffline: true,
      favorites: ['JPN'],
    });

    // Open Country Details for Japan while offline
    const japanCard = root.root.findAll(
      (node) =>
        node.props.accessibilityLabel === 'Featured destination: Japan, Asia' &&
        node.props.onPress,
    )[0];
    await ReactTestRenderer.act(async () => {
      japanCard.props.onPress();
    });
    await flush(5);

    expect(queryByTestId(root, 'country-details-screen')).not.toBeNull();
    expect(
      hasText(root, "You're offline. Showing cached country details."),
    ).toBe(true);
    expect(hasText(root, 'Tokyo')).toBe(true);
    expect(hasText(root, 'Offline accessible Kyoto memory')).toBe(true);
  });
});
