import { useEffect } from 'react';
import { AsyncView, Button, Card, PageHeader } from '@/shared';
import { useNotifications } from '../hooks/useNotifications';
import { NotificationList } from '../ui/NotificationList';

export function NotificationsPageContainer() {
  const { items, unread, state, reload, markRead, markAllRead } = useNotifications();
  useEffect(() => {
    void reload();
  }, [reload]);
  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle={`${unread} unread`}
        actions={
          <Button variant="secondary" onClick={markAllRead} disabled={!unread}>
            Mark all as read
          </Button>
        }
      />
      <Card>
        <AsyncView status={state.status} error={state.error} onRetry={reload} hasData={items.length > 0}>
          <NotificationList items={items} onRead={markRead} />
        </AsyncView>
      </Card>
    </>
  );
}
