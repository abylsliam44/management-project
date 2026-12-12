import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ApiError, toErrorMessage, type StorageService } from '@/core';
import { failWith, initialAsyncState, startLoading, succeed, type AsyncState } from '@/shared';
import type { AuthApi } from '../api/authApi';
import type { Credentials, ProfileUpdate, User } from './types';

/** Dependencies this feature expects to be injected via thunk.extraArgument. */
export interface AuthDeps {
  authApi: AuthApi;
  storage: StorageService;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  /** 'idle' until the persisted session has been checked on start-up. */
  sessionChecked: boolean;
  login: AsyncState;
  profile: AsyncState;
}

const initialState: AuthState = {
  user: null,
  token: null,
  sessionChecked: false,
  login: { ...initialAsyncState },
  profile: { ...initialAsyncState },
};

const TOKEN_KEY = 'auth.token';
const createThunk = createAsyncThunk.withTypes<{ extra: AuthDeps; rejectValue: string }>();

export const login = createThunk('auth/login', async (credentials: Credentials, { extra, rejectWithValue }) => {
  try {
    const result = await extra.authApi.login(credentials);
    extra.authApi.setToken(result.token);
    extra.storage.set(TOKEN_KEY, result.token);
    return result;
  } catch (e) {
    return rejectWithValue(toErrorMessage(e));
  }
});

/** Restores a session from storage on application start. */
export const restoreSession = createThunk('auth/restoreSession', async (_: void, { extra, rejectWithValue }) => {
  const token = extra.storage.get<string>(TOKEN_KEY);
  if (!token) return rejectWithValue('No stored session');
  extra.authApi.setToken(token);
  try {
    const user = await extra.authApi.me();
    return { token, user };
  } catch (e) {
    // Only an explicit 401 invalidates the stored session; transient errors keep it for the next attempt.
    if (e instanceof ApiError && e.isUnauthorized) {
      extra.storage.remove(TOKEN_KEY);
      extra.authApi.setToken(null);
    }
    return rejectWithValue(toErrorMessage(e));
  }
});

export const updateProfile = createThunk('auth/updateProfile', async (patch: ProfileUpdate, { extra, rejectWithValue }) => {
  try {
    return await extra.authApi.updateProfile(patch);
  } catch (e) {
    return rejectWithValue(toErrorMessage(e));
  }
});

export const logout = createThunk('auth/logout', async (_: void, { extra }) => {
  extra.storage.remove(TOKEN_KEY);
  extra.authApi.setToken(null);
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    profileStatusReset(state) {
      state.profile = { ...initialAsyncState };
    },
  },
  extraReducers: (b) => {
    b.addCase(login.pending, (s) => startLoading(s.login))
      .addCase(login.fulfilled, (s, a) => {
        succeed(s.login);
        s.user = a.payload.user;
        s.token = a.payload.token;
        s.sessionChecked = true;
      })
      .addCase(login.rejected, (s, a) => failWith(s.login, a.payload))
      .addCase(restoreSession.fulfilled, (s, a) => {
        s.user = a.payload.user;
        s.token = a.payload.token;
        s.sessionChecked = true;
      })
      .addCase(restoreSession.rejected, (s) => {
        s.sessionChecked = true;
      })
      .addCase(updateProfile.pending, (s) => startLoading(s.profile))
      .addCase(updateProfile.fulfilled, (s, a) => {
        succeed(s.profile);
        s.user = a.payload;
      })
      .addCase(updateProfile.rejected, (s, a) => failWith(s.profile, a.payload))
      .addCase(logout.fulfilled, () => ({ ...initialState, sessionChecked: true }));
  },
});

export const { profileStatusReset } = authSlice.actions;
export const authReducer = authSlice.reducer;

// ---- selectors (feature-local root shape keeps the feature independent of the app store) ----
type AuthRoot = { auth: AuthState };
export const selectCurrentUser = (s: AuthRoot) => s.auth.user;
export const selectIsAuthenticated = (s: AuthRoot) => s.auth.user !== null;
export const selectSessionChecked = (s: AuthRoot) => s.auth.sessionChecked;
export const selectLoginState = (s: AuthRoot) => s.auth.login;
export const selectProfileState = (s: AuthRoot) => s.auth.profile;
