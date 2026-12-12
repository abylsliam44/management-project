import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useThunkDispatch } from '@/shared';
import { login, logout, selectCurrentUser, selectIsAuthenticated, selectLoginState } from '../model/authSlice';
import type { Credentials } from '../model/types';

/** Facade hook: hides Redux details from UI containers of other features/layouts. */
export function useAuth() {
  const dispatch = useThunkDispatch();
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const loginState = useSelector(selectLoginState);
  return {
    user,
    isAuthenticated,
    loginState,
    login: useCallback((c: Credentials) => dispatch(login(c)), [dispatch]),
    logout: useCallback(() => dispatch(logout()), [dispatch]),
  };
}
