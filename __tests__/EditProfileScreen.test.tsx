import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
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
const mockedImagePicker = ImagePicker as jest.Mocked<typeof ImagePicker>;
const fetchMock = jest.fn();

let tree: ReactTestRenderer.ReactTestRenderer | undefined;
let activeStore: AppStore | undefined;

async function openEditProfile() {
  mockedAsyncStorage.getItem.mockImplementation((key: string) => {
    if (key === '@travora/onboarding_completed') {
      return Promise.resolve('true');
    }
    return Promise.resolve(null);
  });
  mockedSecureStore.getItemAsync.mockResolvedValue('stored-token');

  fetchMock.mockImplementation((input: string | Request) => {
    const url = typeof input === 'string' ? input : input.url;
    if (url.includes('dummyjson.com/auth/me')) {
      return Promise.resolve(mockResponse({ body: EMILY_LOGIN_RESPONSE }));
    }
    if (url.includes('dummyjson.com/users/1')) {
      return Promise.resolve(mockResponse({ body: { id: 1 } }));
    }
    if (url.includes('apicountries.com/countries')) {
      return Promise.resolve(mockResponse({ body: SAMPLE_REST_COUNTRIES }));
    }
    return Promise.resolve(mockResponse({ status: 404, body: {} }));
  });

  activeStore = createAppStore();
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<App store={activeStore} />);
  });
  await flush(5);

  // Open Profile tab -> tap Profile card
  await ReactTestRenderer.act(async () => {
    byTestId(
      tree as ReactTestRenderer.ReactTestRenderer,
      'tab-profile',
    ).props.onPress();
  });
  await flush(2);

  const profileCard = (
    tree as ReactTestRenderer.ReactTestRenderer
  ).root.findAll(
    (node) =>
      typeof node.props.accessibilityLabel === 'string' &&
      node.props.accessibilityLabel.startsWith('Profile for Emily Johnson') &&
      node.props.onPress,
  )[0];
  await ReactTestRenderer.act(async () => {
    profileCard.props.onPress();
  });
  await flush(3);

  return {
    root: tree as ReactTestRenderer.ReactTestRenderer,
    store: activeStore,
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
    activeStore = undefined;
  }
  await flush(1);
});

describe('EditProfileScreen', () => {
  it('opens from Profile card with a non-editable username field', async () => {
    const { root } = await openEditProfile();

    expect(queryByTestId(root, 'edit-profile-screen')).not.toBeNull();
    const usernameInput = byTestId(root, 'edit-profile-username-input');
    expect(usernameInput.props.value).toBe('emilys');
    expect(usernameInput.props.editable).toBe(false);
    expect(hasText(root, 'Username cannot be changed.')).toBe(true);
  });

  it('updates and resets the profile photo with persistent storage', async () => {
    mockedImagePicker.requestMediaLibraryPermissionsAsync.mockResolvedValueOnce(
      { granted: true, status: 'granted' } as never,
    );
    mockedImagePicker.launchImageLibraryAsync.mockResolvedValueOnce({
      canceled: false,
      assets: [{ uri: 'file:///tmp/new-avatar.jpg' }],
    } as never);

    const { root, store } = await openEditProfile();

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'edit-profile-change-photo-button').props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      await byTestId(root, 'edit-profile-gallery-button').props.onPress();
    });
    await flush();

    expect(store.getState().preferences.profileAvatarUri).toContain(
      '/travora-profile/',
    );
    expect(hasText(root, 'Profile photo updated.')).toBe(true);

    // Reset back to default avatar
    await ReactTestRenderer.act(async () => {
      await byTestId(root, 'edit-profile-reset-photo-button').props.onPress();
    });
    await flush();

    expect(store.getState().preferences.profileAvatarUri).toBeNull();
  });

  it('validates password fields and submits password update without storing password locally', async () => {
    const { root } = await openEditProfile();

    // Empty submit triggers validation errors
    await ReactTestRenderer.act(async () => {
      await byTestId(root, 'edit-profile-update-password-button').props.onPress();
    });
    expect(hasText(root, 'Please enter your current password.')).toBe(true);
    expect(hasText(root, 'Please enter a new password.')).toBe(true);

    // Valid password change
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'edit-profile-current-password').props.onChangeText(
        'emilyspass',
      );
      byTestId(root, 'edit-profile-new-password').props.onChangeText(
        'newTravel2026',
      );
      byTestId(root, 'edit-profile-confirm-password').props.onChangeText(
        'newTravel2026',
      );
    });
    await ReactTestRenderer.act(async () => {
      await byTestId(root, 'edit-profile-update-password-button').props.onPress();
    });
    await flush();

    expect(queryByTestId(root, 'edit-profile-password-feedback')).not.toBeNull();
    expect(hasText(root, 'Password update request succeeded')).toBe(true);
    const asyncStorageWrites = mockedAsyncStorage.setItem.mock.calls.flat();
    expect(asyncStorageWrites).not.toContain('newTravel2026');
  });
});
