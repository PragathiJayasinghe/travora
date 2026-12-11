export { LoginScreen } from './screens/LoginScreen';
export { RegisterScreen } from './screens/RegisterScreen';
export { ForgotPasswordPlaceholderScreen } from './screens/ForgotPasswordPlaceholderScreen';
export {
  authReducer,
  clearAuthError,
  clearRegistrationError,
  clearRegistrationNotice,
  loginUser,
  logoutUser,
  registerUser,
  restoreSession,
  selectAuth,
  selectCurrentUser,
  selectIsAuthenticated,
} from './store/authSlice';
export type { AuthState } from './store/authSlice';
export type {
  AuthUser,
  LoginCredentials,
  RegisterFormValues,
  RegisterPayload,
  SimulatedRegistrationResult,
} from './types';
