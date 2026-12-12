import { useCallback } from 'react';
import { shallowEqual, useSelector } from 'react-redux';
import { useThunkDispatch } from '@/shared';
import {
  fetchNotifications,
  markAllRead,
  markNotificationRead,
  selectAllNotifications,
  selectNotificationsState,
  selectUnreadCount,
} from '../model/notificationsSlice';
import type { AppNotification } from '../model/types';

export function useNotifications() {
  const dispatch = useThunkDispatch();
  return {
    items: useSelector(selectAllNotifications),
    unread: useSelector(selectUnreadCount),
    state: useSelector(selectNotificationsState, shallowEqual),
    reload: useCallback(() => dispatch(fetchNotifications()), [dispatch]),
    markRead: useCallback((n: AppNotification) => dispatch(markNotificationRead(n)), [dispatch]),
    markAllRead: useCallback(() => dispatch(markAllRead()), [dispatch]),
  };
}
