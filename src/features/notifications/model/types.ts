export type NotificationType = 'info' | 'success' | 'warning';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  /** true for notifications produced on the client (not persisted on the server). */
  local?: boolean;
}

export interface Toast {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
}
