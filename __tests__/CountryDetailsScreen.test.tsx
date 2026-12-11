import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import App from '../App';
import { createAppStore } from '@/store';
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

async function openCountryDetails(options?: {
  persistedFavorites?: string[];
  alphaResponse?: () => Promise<Response>;
}) {
  mockedAsyncStorage.getItem.mockImplementation((key: string) => {
    if (key === '@travora/onboarding_completed') {
      return Promise.resolve('true');
    }
    if (key === '@travora/favorite_countries') {
      return Promise.resolve(
        options?.persistedFavorites
          ? JSON.stringify(options.persistedFavorites)
          : null,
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
    if (url.includes('restcountries.com/v3.1/all')) {
      return Promise.resolve(mockResponse({ body: SAMPLE_REST_COUNTRIES }));
    }
    if (url.includes('restcountries.com/v3.1/alpha/JPN')) {
      return options?.alphaResponse
        ? options.alphaResponse()
        : Promise.resolve(mockResponse({ body: SAMPLE_REST_COUNTRIES[0] }));
    }
    return Promise.resolve(mockResponse({ status: 404, body: {} }));
  });

  const store = createAppStore();
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<App store={store} />);
  });
  await flush(5);

  // Tap Featured Destination (Japan) on Explore
  const japanCard = (tree as ReactTestRenderer.ReactTestRenderer).root.findAll(
    (node) =>
      node.props.accessibilityLabel === 'Featured destination: Japan, Asia' &&
      node.props.onPress,
  )[0];
  await ReactTestRenderer.act(async () => {
    japanCard.props.onPress();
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
});

describe('CountryDetailsScreen', () => {
  it('loads country details via cca3 and displays overview, language, and currency info', async () => {
    const { root } = await openCountryDetails();

    expect(queryByTestId(root, 'country-details-screen')).not.toBeNull();
    expect(queryByTestId(root, 'country-hero')).not.toBeNull();
    expect(queryByTestId(root, 'country-identity-card')).not.toBeNull();
    expect(hasText(root, 'Tokyo')).toBe(true);
    expect(hasText(root, '125,836,021')).toBe(true);
    expect(hasText(root, 'UTC+09:00')).toBe(true);
    expect(hasText(root, 'Japanese')).toBe(true);
    expect(hasText(root, 'Japanese yen (JPY · ¥)')).toBe(true);
    expect(hasText(root, 'Left')).toBe(true);
    expect(hasText(root, '+81')).toBe(true);
  });

  it('requires favouriting before opening Travel Journal, persists favourite, and navigates to TravelJournal', async () => {
    const { root, store } = await openCountryDetails();

    // Non-favourite cannot open Travel Journal directly
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'open-travel-journal-button').props.onPress();
    });
    expect(
      queryByTestId(root, 'journal-favorite-required-notice'),
    ).not.toBeNull();
    expect(queryByTestId(root, 'travel-journal-screen')).toBeNull();

    // Save to favourites and verify AsyncStorage persistence
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'country-details-favorite-button').props.onPress();
    });
    await flush();

    expect(store.getState().favorites.ids).toEqual(['JPN']);
    expect(queryByTestId(root, 'country-saved-badge')).not.toBeNull();
    expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(
      '@travora/favorite_countries',
      JSON.stringify(['JPN']),
    );

    // Now Open Travel Journal navigates with cca3
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'open-travel-journal-button').props.onPress();
    });
    await flush();

    expect(queryByTestId(root, 'travel-journal-screen')).not.toBeNull();
    expect(hasText(root, 'Travel Journal (JPN)')).toBe(true);
  });

  it('hydrates persisted favourites on app launch', async () => {
    const { root, store } = await openCountryDetails({
      persistedFavorites: ['JPN'],
    });

    expect(store.getState().favorites.ids).toEqual(['JPN']);
    expect(queryByTestId(root, 'country-saved-badge')).not.toBeNull();
  });

  it('shows error state with retry when /alpha/{code} fails', async () => {
    let shouldFail = true;
    const { root } = await openCountryDetails({
      alphaResponse: () =>
        shouldFail
          ? Promise.resolve(mockResponse({ status: 500, body: {} }))
          : Promise.resolve(mockResponse({ body: SAMPLE_REST_COUNTRIES[0] })),
    });

    expect(hasText(root, 'Could not load country details')).toBe(true);

    shouldFail = false;
    const retryBtn = root.root.findAll(
      (node) => node.props.label === 'Try Again' && node.props.onPress,
    )[0];
    await ReactTestRenderer.act(async () => {
      retryBtn.props.onPress();
    });
    await flush(5);

    expect(queryByTestId(root, 'country-identity-card')).not.toBeNull();
  });
});
