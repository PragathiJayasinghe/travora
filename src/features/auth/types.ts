/**
 * Shared authentication domain types for Travora.
 */

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender?: string;
  image?: string;
}

export interface LoginCredentials {
  /** Either a username or the email address linked to the account. */
  identifier: string;
  password: string;
}

export interface RegisterFormValues {
  fullName: string;
  username: string;
  password: string;
  confirmPassword: string;
}

export interface RegisterPayload {
  fullName: string;
  username: string;
  password: string;
}

export interface SimulatedRegistrationResult {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export interface AuthSession extends AuthTokens {
  user: AuthUser;
}

/** Raw response returned by `POST https://dummyjson.com/auth/login`. */
export interface DummyJsonLoginResponse extends AuthUser {
  accessToken: string;
  refreshToken: string;
}
