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
} from '../test/testUtils';

const mockedAsyncStorage = AsyncStorage as jest.Mocked<typeof AsyncStorage>;
const mockedSecureStore = SecureStore as jest.Mocked<typeof SecureStore>;
const fetchMock = jest.fn();

let tree: ReactTestRenderer.ReactTestRenderer | undefined;

async function renderApp() {
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<App store={createAppStore()} />);
  });
  await flush();
  return tree as ReactTestRenderer.ReactTestRenderer;
}

async function press(
  root: ReactTestRenderer.ReactTestRenderer,
  testID: string,
) {
  await ReactTestRenderer.act(async () => {
    await byTestId(root, testID).props.onPress();
  });
  await flush();
}

async function type(
  root: ReactTestRenderer.ReactTestRenderer,
  testID: string,
  text: string,
) {
  await ReactTestRenderer.act(async () => {
    byTestId(root, testID).props.onChangeText(text);
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  mockedAsyncStorage.getItem.mockResolvedValue('true'); // onboarding already done
  mockedSecureStore.getItemAsync.mockResolvedValue(null); // no stored session
});

afterEach(async () => {
  if (tree) {
    await ReactTestRenderer.act(async () => tree?.unmount());
    tree = undefined;
  }
});

describe('Onboarding → Login → Home flow', () => {
  it('shows onboarding on first launch, then Login after Skip', async () => {
    mockedAsyncStorage.getItem.mockResolvedValue(null);
    const root = await renderApp();

    expect(queryByTestId(root, 'onboarding-screen')).not.toBeNull();

    await press(root, 'onboarding-skip-button');

    expect(mockedAsyncStorage.setItem).toHaveBeenCalledWith(
      '@travora/onboarding_completed',
      'true',
    );
    expect(queryByTestId(root, 'login-screen')).not.toBeNull();
  });

  it('opens Login directly when onboarding is already complete', async () => {
    const root = await renderApp();

    expect(queryByTestId(root, 'onboarding-screen')).toBeNull();
    expect(queryByTestId(root, 'login-screen')).not.toBeNull();
    expect(queryByTestId(root, 'auth-brand-logo')).not.toBeNull();
    expect(hasText(root, 'Welcome back!')).toBe(true);
  });

  it('restores a stored session straight into Home', async () => {
    mockedSecureStore.getItemAsync.mockResolvedValue('stored-token');
    fetchMock.mockResolvedValueOnce(mockResponse({ body: EMILY_LOGIN_RESPONSE }));

    const root = await renderApp();

    expect(fetchMock.mock.calls[0][0]).toBe('https://dummyjson.com/auth/me');
    expect(queryByTestId(root, 'home-screen')).not.toBeNull();
  });
});

describe('LoginScreen', () => {
  it('shows validation errors and does not call the API for an empty form', async () => {
    const root = await renderApp();

    await press(root, 'login-submit-button');

    expect(hasText(root, 'Please enter your email or username.')).toBe(true);
    expect(hasText(root, 'Please enter your password.')).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('signs in, stores tokens in SecureStore only, and navigates to Home', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse({ body: EMILY_LOGIN_RESPONSE }));
    const root = await renderApp();

    await type(root, 'login-identifier-input', 'emilys');
    await type(root, 'login-password-input', 'emilyspass');
    await press(root, 'login-submit-button');

    expect(mockedSecureStore.setItemAsync).toHaveBeenCalledWith(
      'travora.auth.accessToken',
      'access-token-123',
    );
    const asyncStorageWrites = mockedAsyncStorage.setItem.mock.calls.flat();
    expect(asyncStorageWrites).not.toContain('access-token-123');

    expect(queryByTestId(root, 'home-screen')).not.toBeNull();
    expect(hasText(root, 'Emily')).toBe(true);
  });

  it('resolves an email to a username before signing in', async () => {
    fetchMock
      .mockResolvedValueOnce(
        mockResponse({
          body: {
            users: [{ id: 1, username: 'emilys', email: 'emily.johnson@x.dummyjson.com' }],
          },
        }),
      )
      .mockResolvedValueOnce(mockResponse({ body: EMILY_LOGIN_RESPONSE }));
    const root = await renderApp();

    await type(root, 'login-identifier-input', 'emily.johnson@x.dummyjson.com');
    await type(root, 'login-password-input', 'emilyspass');
    await press(root, 'login-submit-button');

    const loginBody = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(loginBody.username).toBe('emilys');
    expect(queryByTestId(root, 'home-screen')).not.toBeNull();
  });

  it('shows a clear error for incorrect credentials and stays on Login', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse({ status: 400, body: { message: 'Invalid credentials' } }),
    );
    const root = await renderApp();

    await type(root, 'login-identifier-input', 'emilys');
    await type(root, 'login-password-input', 'wrongpass');
    await press(root, 'login-submit-button');

    expect(queryByTestId(root, 'login-error-banner')).not.toBeNull();
    expect(hasText(root, 'Incorrect username or password.')).toBe(true);
    expect(queryByTestId(root, 'login-screen')).not.toBeNull();
    expect(mockedSecureStore.setItemAsync).not.toHaveBeenCalled();
  });

  it('shows a network error message when offline', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));
    const root = await renderApp();

    await type(root, 'login-identifier-input', 'emilys');
    await type(root, 'login-password-input', 'emilyspass');
    await press(root, 'login-submit-button');

    expect(hasText(root, 'Unable to connect.')).toBe(true);
  });

  it('shows the loading state and ignores repeat submissions while signing in', async () => {
    let resolveLogin: (value: Response) => void = () => {};
    fetchMock.mockImplementationOnce(
      () => new Promise<Response>((resolve) => { resolveLogin = resolve; }),
    );
    const root = await renderApp();

    await type(root, 'login-identifier-input', 'emilys');
    await type(root, 'login-password-input', 'emilyspass');

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'login-submit-button').props.onPress();
    });

    const button = byTestId(root, 'login-submit-button');
    expect(button.props.loading).toBe(true);
    expect(button.props.disabled).toBe(true);

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'login-submit-button').props.onPress();
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await ReactTestRenderer.act(async () => {
      resolveLogin(mockResponse({ body: EMILY_LOGIN_RESPONSE }));
    });
    await flush();
    expect(queryByTestId(root, 'home-screen')).not.toBeNull();
  });

  it('toggles password visibility', async () => {
    const root = await renderApp();
    const passwordField = () =>
      root.root.findAll(
        (node) =>
          node.props.testID === 'login-password-input' &&
          node.props.secureTextEntry !== undefined,
      )[0];

    expect(passwordField().props.secureTextEntry).toBe(true);

    const toggle = root.root.findAll(
      (node) => node.props.accessibilityLabel === 'Show password' && node.props.onPress,
    )[0];
    await ReactTestRenderer.act(async () => toggle.props.onPress());

    expect(passwordField().props.secureTextEntry).toBe(false);
  });

  it('navigates to Forgot Password and Registration placeholders', async () => {
    const root = await renderApp();

    await press(root, 'login-forgot-password-link');
    expect(queryByTestId(root, 'forgot-password-placeholder-screen')).not.toBeNull();

    await ReactTestRenderer.act(async () => {
      tree?.unmount();
    });
    const root2 = await renderApp();

    await press(root2, 'login-create-account-link');
    expect(queryByTestId(root2, 'register-placeholder-screen')).not.toBeNull();
  });
});
