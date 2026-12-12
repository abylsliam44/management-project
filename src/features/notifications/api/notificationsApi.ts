import type { HttpClient } from '@/core';
import type { AppNotification } from '../model/types';

export interface NotificationsApi {
  list(): Promise<AppNotification[]>;
  markRead(id: string): Promise<AppNotification>;
  markAllRead(): Promise<{ ok: boolean }>;
}

export function createNotificationsApi(http: HttpClient): NotificationsApi {
  return {
    list: () => http.get('/notifications'),
    markRead: (id) => http.patch(`/notifications/${encodeURIComponent(id)}`, { read: true }),
    markAllRead: () => http.post('/notifications/read-all'),
  };
}
