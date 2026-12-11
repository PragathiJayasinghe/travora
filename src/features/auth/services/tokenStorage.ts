import * as SecureStore from 'expo-secure-store';
import { AuthTokens } from '../types';
import { AuthApiError } from './authApi';

/**
 * Authentication tokens are stored exclusively in the device's secure
 * keystore (iOS Keychain / Android Keystore) via Expo SecureStore.
 * Never persist tokens in AsyncStorage.
 */
const ACCESS_TOKEN_KEY = 'travora.auth.accessToken';
const REFRESH_TOKEN_KEY = 'travora.auth.refreshToken';

export async function saveAuthTokens({
  accessToken,
  refreshToken,
}: AuthTokens): Promise<void> {
  try {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
    } else {
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    }
  } catch {
    throw new AuthApiError(
      'STORAGE_ERROR',
      'We could not securely save your session on this device. Please try again.',
    );
  }
}

export async function getAccessToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function clearAuthTokens(): Promise<void> {
  await Promise.allSettled([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
  ]);
}
