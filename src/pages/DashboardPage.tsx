import { useAuth } from '@/features/auth';
import { DashboardContainer } from '@/features/dashboard';
import { useDocumentTitle } from '@/shared';

// Pages are thin: they map a route to feature containers and pass route-level data.
export function DashboardPage() {
  useDocumentTitle('Dashboard');
  const { user } = useAuth();
  return <DashboardContainer greeting={user ? `Welcome back, ${user.name.split(' ')[0]}` : undefined} />;
}
