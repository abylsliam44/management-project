import { EmptyState, cn, formatRelative } from '@/shared';
import type { AppNotification } from '../model/types';

const ICON: Record<AppNotification['type'], string> = { info: 'i', success: '✓', warning: '!' };

export function NotificationList({ items, onRead, compact }: { items: AppNotification[]; onRead: (n: AppNotification) => void; compact?: boolean }) {
  if (!items.length) return <EmptyState title="You're all caught up" text="New notifications will appear here." />;
  return (
    <ul className={cn('notif-list', compact && 'notif-list--compact')}>
      {items.map((n) => (
        <li key={n.id} className={cn('notif', !n.read && 'notif--unread')}>
          <span className={`notif__icon notif__icon--${n.type}`}>{ICON[n.type]}</span>
          <div className="notif__body">
            <p className="notif__title">{n.title}</p>
            <p className="notif__msg">{n.message}</p>
            <span className="muted small">{formatRelative(n.createdAt)}</span>
          </div>
          {!n.read && (
            <button className="link small" onClick={() => onRead(n)}>
              Mark read
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
