import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import App from '../App';
import { countriesApi } from '@/features/countries/api/countriesApi';
import { JournalEntriesByCountry } from '@/storage/journalStorage';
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

async function renderAppWithJournals(options?: {
  favorites?: string[];
  journal?: JournalEntriesByCountry;
}) {
  mockedAsyncStorage.getItem.mockImplementation((key: string) => {
    if (key === '@travora/onboarding_completed') {
      return Promise.resolve('true');
    }
    if (key === '@travora/favorite_countries') {
      return Promise.resolve(
        options?.favorites ? JSON.stringify(options.favorites) : null,
      );
    }
    if (key === '@travora/journal_entries') {
      return Promise.resolve(
        options?.journal ? JSON.stringify(options.journal) : null,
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

  activeStore = createAppStore();
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<App store={activeStore} />);
  });
  await flush(5);

  return { root: tree as ReactTestRenderer.ReactTestRenderer };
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

describe('AllJournalsScreen', () => {
  it('opens directly from the Journals bottom tab and displays empty state when no memories exist', async () => {
    const { root } = await renderAppWithJournals();

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'tab-journals').props.onPress();
    });
    await flush(2);

    expect(queryByTestId(root, 'all-journals-screen')).not.toBeNull();
    expect(hasText(root, 'No travel journals yet')).toBe(true);
  });

  it('opens from Profile, shows stats and country cards, and navigates to TravelJournal', async () => {
    const { root } = await renderAppWithJournals({
      favorites: ['JPN'],
      journal: {
        JPN: [
          {
            id: 'j1',
            cca3: 'JPN',
            note: 'Golden hour at Mount Fuji',
            location: 'Kawaguchiko',
            photoUri: 'file:///mock-documents/travora-journal/fuji.jpg',
            createdAt: '2026-10-15T06:00:00.000Z',
            updatedAt: '2026-10-15T06:00:00.000Z',
          },
          {
            id: 'j2',
            cca3: 'JPN',
            note: 'Kyoto temples',
            createdAt: '2026-10-14T10:00:00.000Z',
            updatedAt: '2026-10-14T10:00:00.000Z',
          },
        ],
        ISL: [
          {
            id: 'i1',
            cca3: 'ISL',
            note: 'Skogafoss rainbow',
            createdAt: '2026-09-01T12:00:00.000Z',
            updatedAt: '2026-09-01T12:00:00.000Z',
          },
        ],
      },
    });

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'tab-profile').props.onPress();
    });
    await flush(2);

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'profile-all-journals-row').props.onPress();
    });
    await flush(3);

    expect(queryByTestId(root, 'all-journals-screen')).not.toBeNull();
    expect(queryByTestId(root, 'all-journals-stats')).not.toBeNull();
    expect(queryByTestId(root, 'journal-summary-card-JPN')).not.toBeNull();
    expect(queryByTestId(root, 'journal-summary-card-ISL')).not.toBeNull();
    expect(hasText(root, 'Golden hour at Mount Fuji')).toBe(true);
    expect(hasText(root, 'Archived memory')).toBe(true);

    // Tapping Japan card opens TravelJournal directly (favourite)
    const japanCard = root.root.findAll(
      (node) =>
        node.props.accessibilityLabel === 'Japan travel journal, 2 entries' &&
        node.props.onPress,
    )[0];
    await ReactTestRenderer.act(async () => {
      japanCard.props.onPress();
    });
    await flush(3);

    expect(queryByTestId(root, 'travel-journal-screen')).not.toBeNull();
    expect(hasText(root, 'Japan Journal')).toBe(true);
  });

  it('opens the New Travel Note form from the + button and lets the user pick any country inside the form', async () => {
    const { root } = await renderAppWithJournals();

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'tab-journals').props.onPress();
    });
    await flush(2);

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'all-journals-add-button').props.onPress();
    });
    await flush(3);

    expect(queryByTestId(root, 'travel-journal-screen')).not.toBeNull();
    expect(queryByTestId(root, 'journal-note-input')).not.toBeNull();
    expect(queryByTestId(root, 'journal-country-selector')).not.toBeNull();

    // Open in-form country picker and choose Japan (even though favourites is empty)
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'journal-country-selector').props.onPress();
    });
    await flush(2);

    expect(queryByTestId(root, 'journal-country-picker-modal')).not.toBeNull();

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'journal-country-option-JPN').props.onPress();
    });
    await flush(2);

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'journal-note-input').props.onChangeText(
        'Sunset over Shibuya Sky',
      );
    });
    await ReactTestRenderer.act(async () => {
      await byTestId(root, 'journal-save-button').props.onPress();
    });
    await flush(3);

    expect(hasText(root, 'Sunset over Shibuya Sky')).toBe(true);
  });
});
