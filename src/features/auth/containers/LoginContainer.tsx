import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LoginForm } from '../ui/LoginForm';

/** Container: connects LoginForm to the store and handles redirect after login. */
export function LoginContainer() {
  const { isAuthenticated, loginState, login } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (isAuthenticated) return <Navigate to={from} replace />;
  return <LoginForm loading={loginState.status === 'loading'} error={loginState.error} onSubmit={login} />;
}
