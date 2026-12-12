import React from 'react';
import { Alert } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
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
const mockedImagePicker = ImagePicker as jest.Mocked<typeof ImagePicker>;
const fetchMock = jest.fn();

let tree: ReactTestRenderer.ReactTestRenderer | undefined;
let activeStore: AppStore | undefined;

async function openJapanJournal(persistedJournal?: JournalEntriesByCountry) {
  mockedAsyncStorage.getItem.mockImplementation((key: string) => {
    if (key === '@travora/onboarding_completed') {
      return Promise.resolve('true');
    }
    if (key === '@travora/favorite_countries') {
      return Promise.resolve(JSON.stringify(['JPN']));
    }
    if (key === '@travora/journal_entries') {
      return Promise.resolve(
        persistedJournal ? JSON.stringify(persistedJournal) : null,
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
      return Promise.resolve(mockResponse({ body: SAMPLE_REST_COUNTRIES[0] }));
    }
    return Promise.resolve(mockResponse({ status: 404, body: {} }));
  });

  const store = createAppStore();
  activeStore = store;
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<App store={store} />);
  });
  await flush(5);

  // Switch to Favourites tab -> tap Add note / Travel notes for Japan
  await ReactTestRenderer.act(async () => {
    byTestId(
      tree as ReactTestRenderer.ReactTestRenderer,
      'tab-favourites',
    ).props.onPress();
  });
  await flush(3);

  await ReactTestRenderer.act(async () => {
    byTestId(
      tree as ReactTestRenderer.ReactTestRenderer,
      'favourite-journal-action-JPN',
    ).props.onPress();
  });
  await flush(4);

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

describe('TravelJournalScreen', () => {
  it('creates a new travel memory with gallery photo, persists it, and updates entry count', async () => {
    mockedImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValueOnce(
      { granted: true, status: 'granted' } as never,
    );
    mockedImagePicker.launchImageLibraryAsync.mockResolvedValueOnce({
      canceled: false,
      assets: [{ uri: 'file:///tmp/cache/kyoto.jpg' }],
    } as never);

    const { root, store } = await openJapanJournal();

    expect(hasText(root, 'Japan Journal')).toBe(true);
    expect(hasText(root, 'No memories yet')).toBe(true);
    // New Travel Note form is hidden until the user taps the '+' button
    expect(queryByTestId(root, 'journal-note-input')).toBeNull();

    // Tap '+' to open New Travel Note form
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'journal-add-new-button').props.onPress();
    });

    // Type note and optional location
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'journal-note-input').props.onChangeText(
        'Early morning walk through Arashiyama bamboo grove.',
      );
      byTestId(root, 'journal-location-input').props.onChangeText('Arashiyama');
    });

    // Open photo picker -> choose Gallery
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'journal-add-photo-button').props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      await byTestId(root, 'journal-gallery-button').props.onPress();
    });

    expect(queryByTestId(root, 'journal-photo-preview')).not.toBeNull();

    // Save entry
    await ReactTestRenderer.act(async () => {
      await byTestId(root, 'journal-save-button').props.onPress();
    });
    await flush();

    const saved = store.getState().journal.entriesByCountry.JPN;
    expect(saved).toHaveLength(1);
    expect(saved[0].note).toBe(
      'Early morning walk through Arashiyama bamboo grove.',
    );
    expect(saved[0].location).toBe('Arashiyama');
    // Photo URI must be copied into the persistent travora-journal directory
    expect(saved[0].photoUri).toContain('/travora-journal/');
    expect(hasText(root, '1 entry')).toBe(true);
    expect(queryByTestId(root, 'journal-success-banner')).not.toBeNull();
    expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(
      '@travora/journal_entries',
      expect.stringContaining('Arashiyama'),
    );
  });

  it('handles denied camera permission gracefully without crashing', async () => {
    mockedImagePicker.requestCameraPermissionsAsync.mockResolvedValueOnce({
      granted: false,
      status: 'denied',
    } as never);

    const { root } = await openJapanJournal();

    // Tap '+' to open New Travel Note form first
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'journal-add-new-button').props.onPress();
    });

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'journal-add-photo-button').props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      await byTestId(root, 'journal-camera-button').props.onPress();
    });

    expect(queryByTestId(root, 'journal-permission-notice')).not.toBeNull();
    expect(hasText(root, 'Camera access is needed')).toBe(true);
  });

  it('edits an existing memory without duplicating and deletes on confirmation while keeping favourite', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, buttons) => {
      const deleteBtn = buttons?.find((b) => b.text === 'Delete');
      deleteBtn?.onPress?.();
    });

    const { root, store } = await openJapanJournal({
      JPN: [
        {
          id: 'mem-1',
          cca3: 'JPN',
          note: 'Original Kyoto note',
          location: 'Kyoto',
          photoUri: 'file:///mock-documents/travora-journal/memory_1.jpg',
          createdAt: '2026-10-14T10:00:00.000Z',
          updatedAt: '2026-10-14T10:00:00.000Z',
        },
      ],
    });

    expect(hasText(root, '1 entry')).toBe(true);
    expect(hasText(root, 'Original Kyoto note')).toBe(true);
    // When opening an existing journal, the New Travel Note form is hidden
    expect(queryByTestId(root, 'journal-note-input')).toBeNull();

    // Edit memory
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'journal-edit-mem-1').props.onPress();
    });
    expect(hasText(root, 'Update Memory')).toBe(true);

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'journal-note-input').props.onChangeText(
        'Updated Kyoto note with ramen tips',
      );
    });
    await ReactTestRenderer.act(async () => {
      await byTestId(root, 'journal-save-button').props.onPress();
    });
    await flush();

    const afterEdit = store.getState().journal.entriesByCountry.JPN;
    expect(afterEdit).toHaveLength(1);
    expect(afterEdit[0].id).toBe('mem-1');
    expect(afterEdit[0].note).toBe('Updated Kyoto note with ramen tips');
    expect(afterEdit[0].createdAt).toBe('2026-10-14T10:00:00.000Z');

    // Delete memory -> confirmation triggers delete, favourite stays intact
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'journal-delete-mem-1').props.onPress();
    });
    await flush();

    expect(store.getState().journal.entriesByCountry.JPN).toHaveLength(0);
    expect(store.getState().favorites.ids).toEqual(['JPN']);
    expect(hasText(root, 'No memories yet')).toBe(true);

    alertSpy.mockRestore();
  });
});
