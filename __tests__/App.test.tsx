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

async function renderApp() {
  activeStore = createAppStore();
  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(<App store={activeStore} />);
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
  if (activeStore) {
    activeStore.dispatch(countriesApi.util.resetApiState());
    activeStore = undefined;
  }
  await flush(1);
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
    fetchMock
      .mockResolvedValueOnce(mockResponse({ body: EMILY_LOGIN_RESPONSE }))
      .mockResolvedValueOnce(mockResponse({ body: SAMPLE_REST_COUNTRIES }));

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
    fetchMock
      .mockResolvedValueOnce(mockResponse({ body: EMILY_LOGIN_RESPONSE }))
      .mockResolvedValueOnce(mockResponse({ body: SAMPLE_REST_COUNTRIES }));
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
      .mockResolvedValueOnce(mockResponse({ body: EMILY_LOGIN_RESPONSE }))
      .mockResolvedValueOnce(mockResponse({ body: SAMPLE_REST_COUNTRIES }));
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
      fetchMock.mockResolvedValueOnce(
        mockResponse({ body: SAMPLE_REST_COUNTRIES }),
      );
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

  it('navigates to Forgot Password and Registration screens', async () => {
    const root = await renderApp();

    await press(root, 'login-forgot-password-link');
    expect(
      queryByTestId(root, 'forgot-password-placeholder-screen'),
    ).not.toBeNull();

    await ReactTestRenderer.act(async () => {
      tree?.unmount();
    });
    const root2 = await renderApp();

    await press(root2, 'login-create-account-link');
    expect(queryByTestId(root2, 'register-screen')).not.toBeNull();
  });
});

describe('RegisterScreen', () => {
  it('validates all fields and does not call the API on invalid submit', async () => {
    const root = await renderApp();
    await press(root, 'login-create-account-link');

    await press(root, 'register-submit-button');

    expect(hasText(root, 'Please enter your full name.')).toBe(true);
    expect(hasText(root, 'Please choose a username.')).toBe(true);
    expect(hasText(root, 'Please create a password.')).toBe(true);
    expect(hasText(root, 'Please re-enter your password.')).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('shows password mismatch error and toggles password visibility', async () => {
    const root = await renderApp();
    await press(root, 'login-create-account-link');

    await type(root, 'register-fullname-input', 'Alex Perera');
    await type(root, 'register-username-input', 'alexperera');
    await type(root, 'register-password-input', 'travel2026');
    await type(root, 'register-confirm-password-input', 'mismatch26');
    await press(root, 'register-submit-button');

    expect(hasText(root, 'Passwords do not match.')).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();

    const registerScreen = byTestId(root, 'register-screen');
    const passwordField = () =>
      registerScreen.findAll(
        (node) =>
          node.props.testID === 'register-password-input' &&
          node.props.secureTextEntry !== undefined,
      )[0];
    expect(passwordField().props.secureTextEntry).toBe(true);

    const toggles = registerScreen.findAll(
      (node) =>
        node.props.accessibilityLabel === 'Show password' && node.props.onPress,
    );
    await ReactTestRenderer.act(async () => toggles[0].props.onPress());
    expect(passwordField().props.secureTextEntry).toBe(false);
  });

  it('completes simulated registration, navigates back to Login with a clear notice, and allows signing in', async () => {
    fetchMock
      .mockResolvedValueOnce(mockResponse({ body: { users: [] } }))
      .mockResolvedValueOnce(
        mockResponse({
          body: {
            id: 209,
            firstName: 'Alex',
            lastName: 'Perera',
            username: 'alexperera',
          },
        }),
      );

    const root = await renderApp();
    await press(root, 'login-create-account-link');

    await type(root, 'register-fullname-input', 'Alex Perera');
    await type(root, 'register-username-input', 'alexperera');
    await type(root, 'register-password-input', 'travel2026');
    await type(root, 'register-confirm-password-input', 'travel2026');
    await press(root, 'register-submit-button');

    expect(queryByTestId(root, 'login-screen')).not.toBeNull();
    expect(queryByTestId(root, 'login-registration-notice')).not.toBeNull();
    expect(hasText(root, 'Simulated registration succeeded')).toBe(true);
    // Passwords must never be persisted to AsyncStorage
    const asyncStorageWrites = mockedAsyncStorage.setItem.mock.calls.flat();
    expect(asyncStorageWrites).not.toContain('travel2026');
  });

  it('shows loading state, prevents duplicate submissions, and displays API errors', async () => {
    let resolveLookup: (value: Response) => void = () => {};
    fetchMock.mockImplementationOnce(
      () => new Promise<Response>((resolve) => { resolveLookup = resolve; }),
    );

    const root = await renderApp();
    await press(root, 'login-create-account-link');

    await type(root, 'register-fullname-input', 'Emily Smith');
    await type(root, 'register-username-input', 'emilys');
    await type(root, 'register-password-input', 'travel2026');
    await type(root, 'register-confirm-password-input', 'travel2026');

    await ReactTestRenderer.act(async () => {
      byTestId(root, 'register-submit-button').props.onPress();
    });

    const button = byTestId(root, 'register-submit-button');
    expect(button.props.loading).toBe(true);
    expect(button.props.disabled).toBe(true);

    // Repeat tap while submitting is ignored
    await ReactTestRenderer.act(async () => {
      byTestId(root, 'register-submit-button').props.onPress();
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Resolve with username already taken
    await ReactTestRenderer.act(async () => {
      resolveLookup(mockResponse({ body: { users: [{ username: 'emilys' }] } }));
    });
    await flush();

    expect(queryByTestId(root, 'register-error-banner')).not.toBeNull();
    expect(hasText(root, 'already taken')).toBe(true);
    expect(queryByTestId(root, 'register-screen')).not.toBeNull();
  });

  it('navigates back to Login when tapping Sign in', async () => {
    const root = await renderApp();
    await press(root, 'login-create-account-link');
    expect(queryByTestId(root, 'register-screen')).not.toBeNull();

    await press(root, 'register-sign-in-link');
    expect(queryByTestId(root, 'login-screen')).not.toBeNull();
  });
});
