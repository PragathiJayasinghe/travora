import React from 'react';
import { Alert } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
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
const mockedNotifications = Notifications as jest.Mocked<typeof Notifications>;
const fetchMock = jest.fn();

let tree: ReactTestRenderer.ReactTestRenderer | undefined;
let activeStore: AppStore | undefined;

async function openProfileTab() {
  mockedAsyncStorage.getItem.mockImplementation((key: string) => {
    if (key === '@travora/onboarding_completed') {
      return Promise.resolve('true');
    }
    if (key === '@travora/favorite_countries') {
      return Promise.resolve(JSON.stringify(['JPN', 'ISL']));
    }
    if (key === '@travora/journal_entries') {
      return Promise.resolve(
        JSON.stringify({
          JPN: [
            {
              id: 'entry-1',
              cca3: 'JPN',
              note: 'Kyoto trip',
              createdAt: '2026-12-10T08:00:00Z',
              updatedAt: '2026-12-10T08:00:00Z',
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
    if (url.includes('apicountries.com/countries')) {
      return Promise.resolve(mockResponse({ body: SAMPLE_REST_COUNTRIES }));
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
    byTestId(
      tree as ReactTestRenderer.ReactTestRenderer,
      'tab-profile',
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

describe('ProfileScreen', () => {
  it('displays authenticated user info, email, and live favourite & journal counts', async () => {
    const { root } = await openProfileTab();

    expect(queryByTestId(root, 'profile-tab-screen')).not.toBeNull();
    expect(hasText(root, 'Emily Johnson')).toBe(true);
    expect(hasText(root, '@emilys')).toBe(true);
    expect(hasText(root, 'emily.johnson@x.dummyjson.com')).toBe(true);
    expect(hasText(root, '2 saved')).toBe(true);
    expect(hasText(root, '1 journal note')).toBe(true);
    expect(hasText(root, 'Not set')).toBe(true);
    expect(hasText(root, 'Metric (km)')).toBe(true);
  });

  it('persists offline country data, distance unit, and handles reminder permissions', async () => {
    const { root, store } = await openProfileTab();

    // Enable offline country data
    await ReactTestRenderer.act(async () => {
      await byTestId(root, 'settings-offline-toggle').props.onValueChange(true);
    });
    await flush();

    expect(store.getState().preferences.offlineCountriesEnabled).toBe(true);
    expect(store.getState().preferences.offlineCountriesCount).toBe(
      SAMPLE_REST_COUNTRIES.length,
    );
    expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(
      '@travora/offline_countries_cache',
      expect.stringContaining('Japan'),
    );

    // Enable journal reminders when permission is denied -> shows graceful notice
    mockedNotifications.getPermissionsAsync.mockResolvedValueOnce({
      granted: false,
      status: 'denied',
    } as never);
    mockedNotifications.requestPermissionsAsync.mockResolvedValueOnce({
      granted: false,
      status: 'denied',
    } as never);

    await ReactTestRenderer.act(async () => {
      await byTestId(root, 'settings-reminders-toggle').props.onValueChange(
        true,
      );
    });
    await flush();

    expect(store.getState().preferences.journalRemindersEnabled).toBe(false);
    expect(hasText(root, 'Notification permission is disabled')).toBe(true);

    // Change distance unit to Imperial (mi)
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'settings-distance-row').props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'sheet-option-imperial').props.onPress();
    });
    await flush();

    expect(store.getState().preferences.distanceUnit).toBe('imperial');
    expect(hasText(root, 'Imperial (mi)')).toBe(true);
  });

  it('logs out securely on confirmation while preserving favourites and journal memories', async () => {
    const alertSpy = jest
      .spyOn(Alert, 'alert')
      .mockImplementation((_title, _msg, buttons) => {
        const confirmBtn = buttons?.find((b) => b.text === 'Log Out');
        confirmBtn?.onPress?.();
      });

    const { root, store } = await openProfileTab();

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'profile-logout-button').props.onPress();
    });
    await flush(3);

    expect(mockedSecureStore.deleteItemAsync).toHaveBeenCalledWith(
      'travora.auth.accessToken',
    );
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(queryByTestId(root, 'login-screen')).not.toBeNull();
    // Favourites and journal data MUST remain preserved after logout
    expect(store.getState().favorites.ids).toEqual(['JPN', 'ISL']);
    expect(store.getState().journal.entriesByCountry.JPN).toHaveLength(1);

    alertSpy.mockRestore();
  });
});
