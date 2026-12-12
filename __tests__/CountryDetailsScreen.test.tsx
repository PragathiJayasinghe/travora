import React from 'react';
import { Alert, Image } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import App from '../App';
import { countriesApi } from '@/features/countries/api/countriesApi';
import { placesApi } from '@/features/places';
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

async function openCountryDetails(options?: {
  persistedFavorites?: string[];
  persistedJournal?: JournalEntriesByCountry;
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
    if (url.includes('apicountries.com/alpha/JPN')) {
      return options?.alphaResponse
        ? options.alphaResponse()
        : Promise.resolve(mockResponse({ body: SAMPLE_REST_COUNTRIES[0] }));
    }
    return Promise.resolve(mockResponse({ status: 404, body: {} }));
  });

  const store = createAppStore();
  activeStore = store;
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
  if (activeStore) {
    activeStore.dispatch(countriesApi.util.resetApiState());
    activeStore.dispatch(placesApi.util.resetApiState());
    activeStore = undefined;
  }
  await flush(1);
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
    expect(hasText(root, 'Japan Journal')).toBe(true);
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

  it('shows empty memories state when the country has no saved journal entries', async () => {
    const { root } = await openCountryDetails({
      persistedFavorites: ['JPN'],
    });

    expect(queryByTestId(root, 'country-memories-section')).not.toBeNull();
    expect(hasText(root, 'Your Travel Memories')).toBe(true);
    expect(hasText(root, 'No memories yet')).toBe(true);
    expect(hasText(root, 'Create your first memory')).toBe(true);
  });

  it('displays only country-specific memories with photos and supports editing and deleting directly from Details', async () => {
    const alertSpy = jest
      .spyOn(Alert, 'alert')
      .mockImplementation((_t, _m, buttons) => {
        const deleteBtn = buttons?.find((b) => b.text === 'Delete');
        deleteBtn?.onPress?.();
      });

    const { root, store } = await openCountryDetails({
      persistedFavorites: ['JPN'],
      persistedJournal: {
        JPN: [
          {
            id: 'jpn-1',
            cca3: 'JPN',
            note: 'Ramen in Shinjuku after landing',
            location: 'Tokyo',
            photoUri: 'file:///mock-documents/travora-journal/tokyo.jpg',
            createdAt: '2026-10-14T10:00:00.000Z',
            updatedAt: '2026-10-14T10:00:00.000Z',
          },
          {
            id: 'jpn-2',
            cca3: 'JPN',
            note: 'Sunrise view of Mount Fuji',
            location: 'Kawaguchiko',
            createdAt: '2026-10-15T06:00:00.000Z',
            updatedAt: '2026-10-15T06:00:00.000Z',
          },
        ],
        ISL: [
          {
            id: 'isl-1',
            cca3: 'ISL',
            note: 'Northern lights over Reykjavik',
            createdAt: '2026-11-02T22:00:00.000Z',
            updatedAt: '2026-11-02T22:00:00.000Z',
          },
        ],
      },
    });

    // Shows count and Japan memories, never Iceland memories
    expect(hasText(root, '2 memories')).toBe(true);
    expect(hasText(root, 'Ramen in Shinjuku after landing')).toBe(true);
    expect(hasText(root, 'Sunrise view of Mount Fuji')).toBe(true);
    expect(hasText(root, 'Northern lights over Reykjavik')).toBe(false);

    // Displays saved photograph URI inside the memory card
    const memoryCard = byTestId(root, 'journal-entry-card-jpn-1');
    const photoImages = memoryCard.findAllByType(Image);
    expect(
      photoImages.some(
        (img) =>
          img.props.source?.uri ===
          'file:///mock-documents/travora-journal/tokyo.jpg',
      ),
    ).toBe(true);

    // Delete second memory -> confirmation deletes it and updates count to 1 memory
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'journal-delete-jpn-2').props.onPress();
    });
    await flush();

    expect(store.getState().journal.entriesByCountry.JPN).toHaveLength(1);
    expect(store.getState().favorites.ids).toEqual(['JPN']);
    expect(hasText(root, '1 memory')).toBe(true);
    expect(hasText(root, 'Sunrise view of Mount Fuji')).toBe(false);

    // Edit remaining memory -> opens TravelJournal pre-loaded in edit mode
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'journal-edit-jpn-1').props.onPress();
    });
    await flush(3);

    expect(queryByTestId(root, 'travel-journal-screen')).not.toBeNull();
    expect(hasText(root, 'Edit Memory')).toBe(true);
    expect(hasText(root, 'Update Memory')).toBe(true);
    expect(byTestId(root, 'journal-note-input').props.value).toBe(
      'Ramen in Shinjuku after landing',
    );

    alertSpy.mockRestore();
  });
});
