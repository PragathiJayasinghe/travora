import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { LoginScreen } from '@/features/auth/screens/LoginScreen';
import type { RootStackScreenProps } from '@/navigation/types';
import { renderWithProviders } from '../../test/renderWithProviders';
import { EMILY_LOGIN_RESPONSE, mockResponse } from '../../test/testUtils';

const fetchMock = jest.fn();

function createMockLoginProps(): RootStackScreenProps<'Login'> {
  return {
    navigation: {
      navigate: jest.fn(),
      goBack: jest.fn(),
      replace: jest.fn(),
      canGoBack: jest.fn(() => false),
    } as unknown as RootStackScreenProps<'Login'>['navigation'],
    route: {
      key: 'Login-test',
      name: 'Login',
      params: undefined,
    },
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

describe('LoginScreen (RNTL)', () => {
  it('renders email/username and password inputs along with Sign In action', async () => {
    await renderWithProviders(<LoginScreen {...createMockLoginProps()} />);

    expect(screen.getByText('Welcome back!')).toBeTruthy();
    expect(
      screen.getByPlaceholderText('Enter your email or username'),
    ).toBeTruthy();
    expect(screen.getByPlaceholderText('Enter your password')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeTruthy();
  });

  it('displays inline validation errors when submitting empty fields', async () => {
    await renderWithProviders(<LoginScreen {...createMockLoginProps()} />);

    await fireEvent.press(screen.getByRole('button', { name: 'Sign In' }));

    expect(
      screen.getByText('Please enter your email or username.'),
    ).toBeTruthy();
    expect(screen.getByText('Please enter your password.')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('submits valid credentials via DummyJSON and updates Redux auth state', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse({ body: EMILY_LOGIN_RESPONSE }),
    );
    const { store } = await renderWithProviders(
      <LoginScreen {...createMockLoginProps()} />,
    );

    await fireEvent.changeText(
      screen.getByPlaceholderText('Enter your email or username'),
      'emilys',
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText('Enter your password'),
      'emilyspass',
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Sign In' }));

    await waitFor(() => {
      expect(store.getState().auth.isAuthenticated).toBe(true);
    });
    expect(store.getState().auth.user?.username).toBe('emilys');
    expect(
      screen.queryByText('Please enter your email or username.'),
    ).toBeNull();
  });
});
