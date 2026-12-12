import React from 'react';
import { StatusBar } from 'react-native';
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
  mockResponse,
  SAMPLE_REST_COUNTRIES,
} from '../test/testUtils';

const mockedAsyncStorage = AsyncStorage as jest.Mocked<typeof AsyncStorage>;
const mockedSecureStore = SecureStore as jest.Mocked<typeof SecureStore>;
const fetchMock = jest.fn();

let tree: ReactTestRenderer.ReactTestRenderer | undefined;
let activeStore: AppStore | undefined;

async function mountApp(storedPreferences?: string | null) {
  mockedAsyncStorage.getItem.mockImplementation((key: string) => {
    if (key === '@travora/onboarding_completed') {
      return Promise.resolve('true');
    }
    if (key === '@travora/user_preferences') {
      return Promise.resolve(storedPreferences ?? null);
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

describe('Dark Mode toggle & persistence', () => {
  it('toggles dark mode in Profile settings, updates StatusBar, and persists to AsyncStorage', async () => {
    const { root, store } = await mountApp(null);

    expect(store.getState().preferences.darkMode).toBe(false);
    expect(root.root.findByType(StatusBar).props.barStyle).toBe('dark-content');

    // Navigate to Profile tab
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'tab-profile').props.onPress();
    });
    await flush(3);

    // Enable Dark Mode
    await ReactTestRenderer.act(async () => {
      await byTestId(root, 'settings-dark-mode-toggle').props.onValueChange(
        true,
      );
    });
    await flush(2);

    expect(store.getState().preferences.darkMode).toBe(true);
    expect(byTestId(root, 'settings-dark-mode-toggle').props.value).toBe(true);
    expect(root.root.findByType(StatusBar).props.barStyle).toBe(
      'light-content',
    );
    expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(
      '@travora/user_preferences',
      expect.stringContaining('"darkMode":true'),
    );

    // Toggle back to Light Mode
    await ReactTestRenderer.act(async () => {
      await byTestId(root, 'settings-dark-mode-toggle').props.onValueChange(
        false,
      );
    });
    await flush(2);

    expect(store.getState().preferences.darkMode).toBe(false);
    expect(root.root.findByType(StatusBar).props.barStyle).toBe('dark-content');
    expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(
      '@travora/user_preferences',
      expect.stringContaining('"darkMode":false'),
    );
  });

  it('restores dark mode automatically after an app restart', async () => {
    const { root, store } = await mountApp(JSON.stringify({ darkMode: true }));

    expect(store.getState().preferences.darkMode).toBe(true);
    expect(root.root.findByType(StatusBar).props.barStyle).toBe(
      'light-content',
    );

    // Navigate to Profile tab and verify toggle reflects persisted state
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'tab-profile').props.onPress();
    });
    await flush(3);

    expect(byTestId(root, 'settings-dark-mode-toggle').props.value).toBe(true);
  });
});
