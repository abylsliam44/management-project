import { LoginContainer } from '@/features/auth';
import { useDocumentTitle } from '@/shared';

export function LoginPage() {
  useDocumentTitle('Sign in');
  return <LoginContainer />;
}
