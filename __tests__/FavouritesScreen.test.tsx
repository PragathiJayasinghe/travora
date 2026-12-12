import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import App from '../App';
import { countriesApi } from '@/features/countries/api/countriesApi';
import { AppStore, createAppStore } from '@/store';
import { JournalEntriesByCountry } from '@/storage/journalStorage';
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

async function openFavouritesTab(options?: {
  persistedFavorites?: string[];
  persistedJournal?: JournalEntriesByCountry;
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
    if (key === '@travora/journal_entries') {
      return Promise.resolve(
        options?.persistedJournal
          ? JSON.stringify(options.persistedJournal)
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

  // Switch to Favourites tab
  await ReactTestRenderer.act(async () => {
    byTestId(
      tree as ReactTestRenderer.ReactTestRenderer,
      'tab-favourites',
    ).props.onPress();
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
    activeStore = undefined;
  }
  await flush(1);
});

describe('FavouritesScreen', () => {
  it('shows empty state when no favourites are saved and navigates to Explore', async () => {
    const { root } = await openFavouritesTab();

    expect(queryByTestId(root, 'favourites-tab-screen')).not.toBeNull();
    expect(hasText(root, 'No favourites yet')).toBe(true);

    const exploreBtn = root.root.findAll(
      (node) => node.props.label === 'Explore destinations' && node.props.onPress,
    )[0];
    await ReactTestRenderer.act(async () => {
      exploreBtn.props.onPress();
    });
    await flush();

    expect(queryByTestId(root, 'home-screen')).not.toBeNull();
  });

  it('displays saved countries with accurate counts, journal status, and navigates to Journal & Details', async () => {
    const { root } = await openFavouritesTab({
      persistedFavorites: ['JPN', 'ISL'],
      persistedJournal: {
        JPN: [
          {
            id: 'entry-1',
            cca3: 'JPN',
            note: 'Visited Arashiyama bamboo grove',
            createdAt: '2026-12-10T08:00:00Z',
            updatedAt: '2026-12-10T08:00:00Z',
          },
          {
            id: 'entry-2',
            cca3: 'JPN',
            note: 'Sunset over Lake Kawaguchi',
            createdAt: '2026-12-11T08:00:00Z',
            updatedAt: '2026-12-11T08:00:00Z',
          },
        ],
      },
    });

    expect(hasText(root, '2 saved countries')).toBe(true);
    expect(queryByTestId(root, 'favourite-country-card-JPN')).not.toBeNull();
    expect(queryByTestId(root, 'favourite-country-card-ISL')).not.toBeNull();
    expect(hasText(root, '2 journal notes')).toBe(true);
    expect(hasText(root, 'Travel notes')).toBe(true);
    expect(hasText(root, 'No notes yet')).toBe(true);
    expect(hasText(root, 'Add note')).toBe(true);

    // Tap Travel notes for Japan -> opens TravelJournal with JPN
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'favourite-journal-action-JPN').props.onPress();
    });
    await flush();

    expect(queryByTestId(root, 'travel-journal-screen')).not.toBeNull();
    expect(hasText(root, 'Japan Journal')).toBe(true);
  });

  it('removes a favourite with Undo support without deleting its personal journal notes', async () => {
    const { root, store } = await openFavouritesTab({
      persistedFavorites: ['JPN', 'ISL'],
      persistedJournal: {
        JPN: [
          {
            id: 'entry-1',
            cca3: 'JPN',
            note: 'Must-keep memory',
            createdAt: '2026-12-10T08:00:00Z',
            updatedAt: '2026-12-10T08:00:00Z',
          },
        ],
      },
    });

    // Remove Japan from favourites
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'favourite-remove-JPN').props.onPress();
    });
    await flush();

    expect(store.getState().favorites.ids).toEqual(['ISL']);
    expect(hasText(root, '1 saved country')).toBe(true);
    expect(queryByTestId(root, 'favourites-undo-banner')).not.toBeNull();
    // Journal entries for JPN MUST remain intact
    expect(store.getState().journal.entriesByCountry.JPN).toHaveLength(1);

    // Undo restores Japan and its journal note count
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'favourites-undo-button').props.onPress();
    });
    await flush();

    expect(store.getState().favorites.ids).toEqual(['ISL', 'JPN']);
    expect(hasText(root, '2 saved countries')).toBe(true);
    expect(hasText(root, '1 journal note')).toBe(true);
  });
});
