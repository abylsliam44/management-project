import { NotificationsPageContainer } from '@/features/notifications';
import { useDocumentTitle } from '@/shared';

export function NotificationsPage() {
  useDocumentTitle('Notifications');
  return <NotificationsPageContainer />;
}
