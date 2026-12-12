import { createAsyncThunk, createEntityAdapter, createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';
import { toErrorMessage } from '@/core';
import { failWith, initialAsyncState, startLoading, succeed, type AsyncState } from '@/shared';
import type { NotificationsApi } from '../api/notificationsApi';
import type { AppNotification, NotificationType, Toast } from './types';

export interface NotificationsDeps {
  notificationsApi: NotificationsApi;
}

const adapter = createEntityAdapter<AppNotification>({ sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt) });

export interface NotificationsState extends AsyncState {
  items: ReturnType<typeof adapter.getInitialState>;
  toasts: Toast[];
}

const initialState: NotificationsState = { ...initialAsyncState, items: adapter.getInitialState(), toasts: [] };

type Root = { notifications: NotificationsState };
const createThunk = createAsyncThunk.withTypes<{ extra: NotificationsDeps; state: Root; rejectValue: string }>();

export const fetchNotifications = createThunk('notifications/fetch', async (_: void, { extra, rejectWithValue }) => {
  try {
    return await extra.notificationsApi.list();
  } catch (e) {
    return rejectWithValue(toErrorMessage(e));
  }
});

export const markNotificationRead = createThunk('notifications/markRead', async (n: AppNotification, { extra, rejectWithValue }) => {
  if (n.local) return n; // client-only notification: nothing to sync
  try {
    return await extra.notificationsApi.markRead(n.id);
  } catch (e) {
    return rejectWithValue(toErrorMessage(e));
  }
});

export const markAllRead = createThunk('notifications/markAllRead', async (_: void, { extra, rejectWithValue }) => {
  try {
    await extra.notificationsApi.markAllRead();
  } catch (e) {
    return rejectWithValue(toErrorMessage(e));
  }
});

export interface PushPayload {
  type: NotificationType;
  title: string;
  message: string;
  toast?: boolean;
}

const slice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    /**
     * Public entry point for other modules (through app-level listeners).
     * `prepare` generates id/timestamp so the reducer stays pure.
     */
    notificationPushed: {
      reducer(state, action: PayloadAction<AppNotification & { toast: boolean }>) {
        const { toast, ...n } = action.payload;
        adapter.addOne(state.items, n);
        if (toast) state.toasts.push({ id: n.id, type: n.type, title: n.title, message: n.message });
      },
      prepare(p: PushPayload) {
        return {
          payload: { id: nanoid(), createdAt: new Date().toISOString(), read: false, local: true, toast: p.toast ?? true, type: p.type, title: p.title, message: p.message },
        };
      },
    },
    toastDismissed(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchNotifications.pending, (s) => startLoading(s))
      .addCase(fetchNotifications.fulfilled, (s, a) => {
        succeed(s);
        const local = Object.values(s.items.entities).filter((n) => n.local);
        adapter.setAll(s.items, [...a.payload, ...local]);
      })
      .addCase(fetchNotifications.rejected, (s, a) => failWith(s, a.payload))
      // optimistic read-marking
      .addCase(markNotificationRead.pending, (s, a) => {
        adapter.updateOne(s.items, { id: a.meta.arg.id, changes: { read: true } });
      })
      .addCase(markNotificationRead.rejected, (s, a) => {
        adapter.updateOne(s.items, { id: a.meta.arg.id, changes: { read: false } });
      })
      .addCase(markAllRead.pending, (s) => {
        Object.values(s.items.entities).forEach((n) => (n.read = true));
      })
      .addCase(markAllRead.rejected, (s, a) => {
        s.error = a.payload ?? null;
      });
  },
});

export const { notificationPushed, toastDismissed } = slice.actions;
export const notificationsReducer = slice.reducer;

const selectors = adapter.getSelectors((s: Root) => s.notifications.items);
export const selectAllNotifications = selectors.selectAll;
export const selectUnreadCount = (s: Root) => selectors.selectAll(s).filter((n) => !n.read).length;
export const selectNotificationsState = (s: Root) => ({ status: s.notifications.status, error: s.notifications.error });
export const selectToasts = (s: Root) => s.notifications.toasts;
