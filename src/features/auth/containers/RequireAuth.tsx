import type { ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { LoadingState } from '@/shared';
import { selectIsAuthenticated, selectSessionChecked } from '../model/authSlice';

/** Route guard: waits for session restore, then redirects anonymous users to /login. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const checked = useSelector(selectSessionChecked);
  const authed = useSelector(selectIsAuthenticated);
  const location = useLocation();
  if (!checked) return <LoadingState label="Restoring session…" />;
  if (!authed) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}
