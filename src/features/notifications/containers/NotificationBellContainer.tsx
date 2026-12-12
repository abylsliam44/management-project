import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useClickOutside } from '@/shared';
import { useNotifications } from '../hooks/useNotifications';
import { NotificationList } from '../ui/NotificationList';

/** Header widget. Reads the same store slice as the Notifications page → always in sync. */
export function NotificationBellContainer() {
  const { items, unread, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useClickOutside(ref, close, open);

  return (
    <div className="bell" ref={ref}>
      <button className="icon-btn bell__btn" aria-label={`Notifications, ${unread} unread`} onClick={() => setOpen((o) => !o)}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {unread > 0 && <span className="bell__count">{unread}</span>}
      </button>
      {open && (
        <div className="dropdown">
          <div className="dropdown__header">
            <strong>Notifications</strong>
            {unread > 0 && (
              <button className="link small" onClick={markAllRead}>
                Mark all read
              </button>
            )}
          </div>
          <NotificationList items={items.slice(0, 5)} onRead={markRead} compact />
          <Link to="/notifications" className="dropdown__footer" onClick={close}>
            View all
          </Link>
        </div>
      )}
    </div>
  );
}
