import {
  AuthSession,
  AuthUser,
  DummyJsonLoginResponse,
  RegisterPayload,
  SimulatedRegistrationResult,
} from '../types';

export const AUTH_API_BASE_URL = 'https://dummyjson.com';

const REQUEST_TIMEOUT_MS = 15000;
const TOKEN_EXPIRY_MINUTES = 60;

export type AuthErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'USER_NOT_FOUND'
  | 'USERNAME_TAKEN'
  | 'SESSION_EXPIRED'
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'SERVER_ERROR'
  | 'STORAGE_ERROR'
  | 'UNKNOWN';

export class AuthApiError extends Error {
  readonly code: AuthErrorCode;

  constructor(code: AuthErrorCode, message: string) {
    super(message);
    this.name = 'AuthApiError';
    this.code = code;
  }
}

interface ApiErrorBody {
  message?: string;
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT';
  body?: unknown;
  token?: string;
}

interface ApiResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
}

async function request<T>(
  path: string,
  { method = 'GET', body, token }: RequestOptions = {},
): Promise<ApiResult<T>> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${AUTH_API_BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    let data: T | null = null;
    try {
      data = (await response.json()) as T;
    } catch {
      data = null;
    }

    return { ok: response.ok, status: response.status, data };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new AuthApiError(
        'TIMEOUT',
        'The request timed out. Please check your connection and try again.',
      );
    }
    throw new AuthApiError(
      'NETWORK_ERROR',
      'Unable to connect. Please check your internet connection and try again.',
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

function toAuthUser(data: AuthUser): AuthUser {
  return {
    id: data.id,
    username: data.username,
    email: data.email,
    firstName: data.firstName,
    lastName: data.lastName,
    gender: data.gender,
    image: data.image,
  };
}

interface UserLookupResponse {
  users: Array<Pick<AuthUser, 'id' | 'username' | 'email'>>;
}

/**
 * DummyJSON authenticates with a *username*, not an email address.
 * If the identifier looks like an email, look up the matching account's
 * username first; otherwise treat the identifier as the username.
 */
export async function resolveUsername(identifier: string): Promise<string> {
  const trimmed = identifier.trim();

  if (!trimmed.includes('@')) {
    return trimmed;
  }

  const email = trimmed.toLowerCase();
  const result = await request<UserLookupResponse>(
    `/users/filter?key=email&value=${encodeURIComponent(email)}&select=username,email`,
  );

  if (!result.ok || !result.data) {
    throw new AuthApiError(
      'SERVER_ERROR',
      'We could not verify your email right now. Please try again or sign in with your username.',
    );
  }

  const match = result.data.users.find(
    (user) => user.email.toLowerCase() === email,
  );

  if (!match) {
    throw new AuthApiError(
      'USER_NOT_FOUND',
      'No account is linked to that email. Try signing in with your username instead.',
    );
  }

  return match.username;
}

/**
 * Authenticates against `POST /auth/login` using a resolved username.
 */
export async function loginWithUsername(
  username: string,
  password: string,
): Promise<AuthSession> {
  const result = await request<DummyJsonLoginResponse & ApiErrorBody>(
    '/auth/login',
    {
      method: 'POST',
      body: { username, password, expiresInMins: TOKEN_EXPIRY_MINUTES },
    },
  );

  if (result.ok && result.data?.accessToken) {
    return {
      user: toAuthUser(result.data),
      accessToken: result.data.accessToken,
      refreshToken: result.data.refreshToken,
    };
  }

  if (result.status === 400 || result.status === 401) {
    throw new AuthApiError(
      'INVALID_CREDENTIALS',
      'Incorrect username or password. Please try again.',
    );
  }

  if (result.status >= 500) {
    throw new AuthApiError(
      'SERVER_ERROR',
      'Our sign-in service is temporarily unavailable. Please try again shortly.',
    );
  }

  throw new AuthApiError(
    'UNKNOWN',
    result.data?.message ?? 'Unable to sign in. Please try again.',
  );
}

/**
 * Fetches the currently authenticated user via `GET /auth/me`.
 */
export async function fetchCurrentUser(accessToken: string): Promise<AuthUser> {
  const result = await request<AuthUser>('/auth/me', { token: accessToken });

  if (result.ok && result.data) {
    return toAuthUser(result.data);
  }

  if (result.status === 401 || result.status === 403) {
    throw new AuthApiError(
      'SESSION_EXPIRED',
      'Your session has expired. Please sign in again.',
    );
  }

  throw new AuthApiError(
    'SERVER_ERROR',
    'Unable to restore your session right now.',
  );
}

interface UsernameLookupResponse {
  users: Array<{ username: string }>;
}

/**
 * Checks whether a username is already used by an existing DummyJSON account.
 */
export async function isUsernameAvailable(username: string): Promise<boolean> {
  const normalized = username.trim().toLowerCase();
  const result = await request<UsernameLookupResponse>(
    `/users/filter?key=username&value=${encodeURIComponent(normalized)}&select=username`,
  );

  if (!result.ok || !result.data) {
    throw new AuthApiError(
      'SERVER_ERROR',
      'Unable to verify username availability right now. Please try again.',
    );
  }

  return !result.data.users.some(
    (user) => user.username.toLowerCase() === normalized,
  );
}

interface DummyJsonAddUserResponse {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
}

/**
 * Simulates user registration against `POST /users/add` after verifying
 * username availability. DummyJSON does not persist newly added users for
 * subsequent `/auth/login` calls.
 */
export async function registerUserAccount({
  fullName,
  username,
  password,
}: RegisterPayload): Promise<SimulatedRegistrationResult> {
  const trimmedUsername = username.trim();
  const available = await isUsernameAvailable(trimmedUsername);

  if (!available) {
    throw new AuthApiError(
      'USERNAME_TAKEN',
      'That username is already taken. Please choose a different one.',
    );
  }

  const nameParts = fullName.trim().split(/\s+/);
  const firstName = nameParts[0] ?? '';
  const lastName = nameParts.slice(1).join(' ');

  const result = await request<DummyJsonAddUserResponse & ApiErrorBody>(
    '/users/add',
    {
      method: 'POST',
      body: {
        firstName,
        lastName,
        username: trimmedUsername,
        password,
      },
    },
  );

  if (result.ok && result.data) {
    return {
      id: result.data.id,
      username: result.data.username || trimmedUsername,
      firstName: result.data.firstName || firstName,
      lastName: result.data.lastName ?? lastName,
    };
  }

  if (result.status >= 500) {
    throw new AuthApiError(
      'SERVER_ERROR',
      'Our registration service is temporarily unavailable. Please try again shortly.',
    );
  }

  throw new AuthApiError(
    'UNKNOWN',
    result.data?.message ?? 'Unable to create your account. Please try again.',
  );
}

/**
 * Simulates updating a user's password via `PUT https://dummyjson.com/users/{id}`.
 * DummyJSON returns a simulated success response without permanently mutating
 * built-in demo accounts.
 */
export async function updateUserPassword(
  userId: number,
  newPassword: string,
): Promise<void> {
  const result = await request<ApiErrorBody>(`/users/${userId}`, {
    method: 'PUT',
    body: { password: newPassword },
  });

  if (result.ok) {
    return;
  }

  if (result.status >= 500) {
    throw new AuthApiError(
      'SERVER_ERROR',
      'Unable to update your password right now. Please try again shortly.',
    );
  }

  throw new AuthApiError(
    'UNKNOWN',
    result.data?.message ?? 'Unable to update your password. Please try again.',
  );
}

export function getAuthErrorMessage(error: unknown): string {
  if (error instanceof AuthApiError) {
    return error.message;
  }
  return 'Something went wrong. Please try again.';
}
