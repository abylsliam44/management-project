// Public API of the auth feature. Other layers must import only from here.
export { createAuthApi, type AuthApi } from './api/authApi';
export {
  authReducer,
  login,
  logout,
  restoreSession,
  updateProfile,
  selectCurrentUser,
  selectIsAuthenticated,
  type AuthState,
  type AuthDeps,
} from './model/authSlice';
export type { User } from './model/types';
export { useAuth } from './hooks/useAuth';
export { LoginContainer } from './containers/LoginContainer';
export { ProfileContainer } from './containers/ProfileContainer';
export { RequireAuth } from './containers/RequireAuth';
