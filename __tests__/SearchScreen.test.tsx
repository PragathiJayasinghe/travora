import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import App from '../App';
import { countriesApi } from '@/features/countries/api/countriesApi';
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

let tree: ReactTestRenderer.ReactTestRenderer | undefined;
let activeStore: AppStore | undefined;

async function waitDebounce() {
  await ReactTestRenderer.act(async () => {
    await new Promise<void>((resolve) => setTimeout(resolve, 240));
  });
}

async function openSearchScreen() {
  mockedAsyncStorage.getItem.mockResolvedValue('true');
  mockedSecureStore.getItemAsync.mockResolvedValue('stored-token');

  fetchMock.mockImplementation((input: string | Request) => {
    const url = typeof input === 'string' ? input : input.url;
    if (url.includes('dummyjson.com/auth/me')) {
      return Promise.resolve(mockResponse({ body: EMILY_LOGIN_RESPONSE }));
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

  const store = createAppStore();
  activeStore = store;
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<App store={store} />);
  });
  await flush(5);

  await ReactTestRenderer.act(async () => {
    byTestId(tree as ReactTestRenderer.ReactTestRenderer, 'explore-search-trigger').props.onPress();
  });
  await flush(3);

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

describe('Search / Discover Screen', () => {
  it('loads cached countries, updates count on region filter and search, and shows empty state when no match', async () => {
    const { root } = await openSearchScreen();

    expect(queryByTestId(root, 'search-tab-screen')).not.toBeNull();
    expect(hasText(root, 'Discover countries')).toBe(true);
    expect(hasText(root, '7 countries')).toBe(true);

    // Filter by Europe -> 3 countries (Iceland, Italy, Portugal)
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'region-chip-Europe').props.onPress();
    });
    expect(hasText(root, '3 countries')).toBe(true);

    // Search "Japan" while Europe is selected -> EmptyState
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'discover-search-input').props.onChangeText('Japan');
    });
    await waitDebounce();
    expect(hasText(root, 'No countries found')).toBe(true);

    // Select All -> Japan appears (1 country)
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'region-chip-All').props.onPress();
    });
    expect(hasText(root, '1 country')).toBe(true);

    // Search by capital "Lisbon" -> Portugal appears
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'discover-search-input').props.onChangeText('Lisbon');
    });
    await waitDebounce();
    expect(hasText(root, '1 country')).toBe(true);
    expect(hasText(root, 'Portugal')).toBe(true);

    // Clear search -> restores all 7 countries immediately
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'discover-search-input').props.onChangeText('');
    });
    expect(hasText(root, '7 countries')).toBe(true);
  });

  it('toggles favourites in Redux and navigates to CountryDetails with cca3', async () => {
    const { root, store } = await openSearchScreen();

    const searchScreen = byTestId(root, 'search-tab-screen');
    const favoriteBtn = searchScreen.findAll(
      (node) =>
        node.props.testID === 'country-favorite-PRT' && node.props.onPress,
    )[0];

    await ReactTestRenderer.act(async () => {
      favoriteBtn.props.onPress();
    });
    expect(store.getState().favorites.ids).toEqual(['PRT']);

    const portugalCard = searchScreen.findAll(
      (node) =>
        node.props.accessibilityLabel === 'Portugal, Europe' &&
        node.props.onPress,
    )[0];
    await ReactTestRenderer.act(async () => {
      portugalCard.props.onPress();
    });
    await flush(5);

    expect(queryByTestId(root, 'country-details-screen')).not.toBeNull();
    expect(hasText(root, 'Lisbon')).toBe(true);
  });
});
