import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import {
  AuthUser,
  LoginCredentials,
  RegisterPayload,
  SimulatedRegistrationResult,
} from '../types';
import {
  AuthApiError,
  fetchCurrentUser,
  getAuthErrorMessage,
  loginWithUsername,
  registerUserAccount,
  resolveUsername,
} from '../services/authApi';
import {
  clearAuthTokens,
  getAccessToken,
  saveAuthTokens,
} from '../services/tokenStorage';

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  /** True while a sign-in request is in flight. */
  isSubmitting: boolean;
  /** True while a simulated registration request is in flight. */
  isRegistering: boolean;
  /** True while the stored session is being restored on app launch. */
  isRestoring: boolean;
  error: string | null;
  registrationError: string | null;
  /** Honest notice shown on Login after simulated DummyJSON registration. */
  registrationNotice: string | null;
}

export const initialAuthState: AuthState = {
  user: null,
  isAuthenticated: false,
  isSubmitting: false,
  isRegistering: false,
  isRestoring: true,
  error: null,
  registrationError: null,
  registrationNotice: null,
};

interface AuthThunkConfig {
  state: { auth: AuthState };
  rejectValue: string;
}

export const loginUser = createAsyncThunk<
  AuthUser,
  LoginCredentials,
  AuthThunkConfig
>(
  'auth/login',
  async ({ identifier, password }, { rejectWithValue }) => {
    try {
      const username = await resolveUsername(identifier);
      const session = await loginWithUsername(username, password);
      await saveAuthTokens(session);
      return session.user;
    } catch (error) {
      return rejectWithValue(getAuthErrorMessage(error));
    }
  },
  {
    // Prevents multiple simultaneous sign-in submissions.
    condition: (_, { getState }) => !getState().auth.isSubmitting,
  },
);

export const registerUser = createAsyncThunk<
  SimulatedRegistrationResult,
  RegisterPayload,
  AuthThunkConfig
>(
  'auth/register',
  async (payload, { rejectWithValue }) => {
    try {
      return await registerUserAccount(payload);
    } catch (error) {
      return rejectWithValue(getAuthErrorMessage(error));
    }
  },
  {
    // Prevents multiple simultaneous registration submissions.
    condition: (_, { getState }) => !getState().auth.isRegistering,
  },
);

export const restoreSession = createAsyncThunk<
  AuthUser | null,
  void,
  AuthThunkConfig
>('auth/restoreSession', async () => {
  const token = await getAccessToken();
  if (!token) {
    return null;
  }

  try {
    return await fetchCurrentUser(token);
  } catch (error) {
    if (error instanceof AuthApiError && error.code === 'SESSION_EXPIRED') {
      await clearAuthTokens();
    }
    return null;
  }
});

export const logoutUser = createAsyncThunk<void, void, AuthThunkConfig>(
  'auth/logout',
  async () => {
    await clearAuthTokens();
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    clearRegistrationError: (state) => {
      state.registrationError = null;
    },
    clearRegistrationNotice: (state) => {
      state.registrationNotice = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.isSubmitting = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isSubmitting = false;
        state.isAuthenticated = true;
        state.user = action.payload;
        state.registrationNotice = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isSubmitting = false;
        state.error = action.payload ?? 'Unable to sign in. Please try again.';
      })
      .addCase(registerUser.pending, (state) => {
        state.isRegistering = true;
        state.registrationError = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isRegistering = false;
        state.registrationError = null;
        state.registrationNotice = `Simulated registration succeeded for @${action.payload.username}. DummyJSON does not persist new accounts — sign in using test credentials (e.g. emilys / emilyspass).`;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isRegistering = false;
        state.registrationError =
          action.payload ?? 'Unable to create your account. Please try again.';
      })
      .addCase(restoreSession.pending, (state) => {
        state.isRestoring = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.isRestoring = false;
        state.user = action.payload;
        state.isAuthenticated = action.payload !== null;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.isRestoring = false;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      });
  },
});

export const {
  clearAuthError,
  clearRegistrationError,
  clearRegistrationNotice,
} = authSlice.actions;
export const authReducer = authSlice.reducer;

type StateWithAuth = { auth: AuthState };

export const selectAuth = (state: StateWithAuth) => state.auth;
export const selectCurrentUser = (state: StateWithAuth) => state.auth.user;
export const selectIsAuthenticated = (state: StateWithAuth) =>
  state.auth.isAuthenticated;
