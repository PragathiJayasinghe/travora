import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import App from '../App';
import { countriesApi } from '@/features/countries/api/countriesApi';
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

async function renderAuthenticatedApp(countriesResponse?: () => Promise<Response>) {
  mockedAsyncStorage.getItem.mockResolvedValue('true');
  mockedSecureStore.getItemAsync.mockResolvedValue('stored-token');

  fetchMock.mockImplementation((input: string | Request) => {
    const url = typeof input === 'string' ? input : input.url;
    if (url.includes('dummyjson.com/auth/me')) {
      return Promise.resolve(mockResponse({ body: EMILY_LOGIN_RESPONSE }));
    }
    if (url.includes('apicountries.com/countries')) {
      return countriesResponse
        ? countriesResponse()
        : Promise.resolve(mockResponse({ body: SAMPLE_REST_COUNTRIES }));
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
    activeStore = undefined;
  }
  await flush(1);
});

describe('Home / Explore Screen', () => {
  it('renders personalized greeting, featured destination, popular countries, and live region counts', async () => {
    const { root } = await renderAuthenticatedApp();

    expect(queryByTestId(root, 'home-screen')).not.toBeNull();
    expect(hasText(root, 'Emily')).toBe(true);
    expect(hasText(root, 'Explore the world')).toBe(true);
    expect(queryByTestId(root, 'featured-destination-card')).not.toBeNull();
    expect(queryByTestId(root, 'popular-country-card-JPN')).not.toBeNull();
    expect(queryByTestId(root, 'popular-country-card-ISL')).not.toBeNull();
    expect(queryByTestId(root, 'popular-country-card-PRT')).not.toBeNull();
    expect(queryByTestId(root, 'popular-country-card-MAR')).not.toBeNull();
    expect(queryByTestId(root, 'popular-country-card-NZL')).not.toBeNull();
    expect(queryByTestId(root, 'popular-country-card-ITA')).not.toBeNull();

    // Live region counts from SAMPLE_REST_COUNTRIES (Europe has 3, Asia has 1)
    expect(queryByTestId(root, 'region-card-Europe')).not.toBeNull();
    expect(hasText(root, '3 countries')).toBe(true);
  });

  it('toggles favourites in Redux state', async () => {
    const { root, store } = await renderAuthenticatedApp();

    expect(store.getState().favorites.ids).toEqual([]);

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'country-favorite-ISL').props.onPress();
    });
    expect(store.getState().favorites.ids).toEqual(['ISL']);

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'country-favorite-ISL').props.onPress();
    });
    expect(store.getState().favorites.ids).toEqual([]);
  });

  it('navigates to CountryDetails with cca3 when tapping a country card', async () => {
    const { root } = await renderAuthenticatedApp();

    const icelandCard = root.root.findAll(
      (node) =>
        node.props.accessibilityLabel === 'Iceland, Europe' &&
        node.props.onPress,
    )[0];

    await ReactTestRenderer.act(async () => {
      icelandCard.props.onPress();
    });
    await flush(5);

    expect(queryByTestId(root, 'country-details-screen')).not.toBeNull();
    expect(hasText(root, 'Reykjavik')).toBe(true);
  });

  it('navigates to Search with region filter when tapping a region card', async () => {
    const { root } = await renderAuthenticatedApp();

    const europeCard = root.root.findAll(
      (node) =>
        node.props.accessibilityLabel === 'Europe, 3 countries' &&
        node.props.onPress,
    )[0];

    await ReactTestRenderer.act(async () => {
      europeCard.props.onPress();
    });
    await flush();

    expect(queryByTestId(root, 'search-tab-screen')).not.toBeNull();
    expect(
      byTestId(root, 'region-chip-Europe').props.accessibilityState.selected,
    ).toBe(true);
    expect(hasText(root, '3 countries')).toBe(true);
  });

  it('navigates to Search when tapping the search bar', async () => {
    const { root } = await renderAuthenticatedApp();

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'explore-search-trigger').props.onPress();
    });
    await flush();

    expect(queryByTestId(root, 'search-tab-screen')).not.toBeNull();
  });

  it('displays error state and retries when REST Countries fails', async () => {
    let shouldFail = true;
    const { root } = await renderAuthenticatedApp(() =>
      shouldFail
        ? Promise.resolve(mockResponse({ status: 500, body: {} }))
        : Promise.resolve(mockResponse({ body: SAMPLE_REST_COUNTRIES })),
    );

    expect(hasText(root, 'Unable to load destinations')).toBe(true);

    shouldFail = false;
    const retryButton = root.root.findAll(
      (node) => node.props.label === 'Try Again' && node.props.onPress,
    )[0];
    await ReactTestRenderer.act(async () => {
      retryButton.props.onPress();
    });
    await flush(5);

    expect(queryByTestId(root, 'featured-destination-card')).not.toBeNull();
  });
});
