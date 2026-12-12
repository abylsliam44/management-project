/**
 * Cross-feature orchestration (Mediator / event-driven communication).
 *
 * Features never import each other. When something in one feature must
 * cause a reaction in another, the rule is declared HERE, in the app layer,
 * which is the only layer allowed to know about all features.
 */
import { isAnyOf, type TypedStartListening } from '@reduxjs/toolkit';
import { login, restoreSession } from '@/features/auth';
import { createProject, createTask, deleteTask, updateTaskStatus } from '@/features/projects';
import { dashboardInvalidated } from '@/features/dashboard';
import { fetchNotifications, notificationPushed } from '@/features/notifications';
import type { AppServices } from './container';
import type { AppDispatch, RootState } from './store';

type StartListening = TypedStartListening<RootState, AppDispatch, AppServices>;

const STATUS_LABEL = { todo: 'To do', in_progress: 'In progress', review: 'Review', done: 'Done' } as const;

export function registerListeners(startListening: StartListening) {
  // 1. Projects → Notifications: completing a task produces a notification (respecting Settings).
  startListening({
    actionCreator: updateTaskStatus.fulfilled,
    effect: (action, api) => {
      const prefs = api.getState().settings.notifications;
      const task = action.payload;
      if (task.status === 'done' && prefs.taskUpdates) {
        api.dispatch(
          notificationPushed({ type: 'success', title: 'Task completed', message: `"${task.title}" was moved to Done.`, toast: prefs.toasts }),
        );
      }
    },
  });

  // 2. Projects → Notifications: failed optimistic update surfaces as a warning toast.
  startListening({
    actionCreator: updateTaskStatus.rejected,
    effect: (action, api) => {
      const { task, status } = action.meta.arg;
      api.dispatch(
        notificationPushed({
          type: 'warning',
          title: 'Change reverted',
          message: `Could not move "${task.title}" to ${STATUS_LABEL[status]}. ${action.payload ?? ''}`,
          toast: api.getState().settings.notifications.toasts,
        }),
      );
    },
  });

  // 3. Projects → Dashboard: any data mutation makes analytics stale.
  startListening({
    matcher: isAnyOf(createProject.fulfilled, createTask.fulfilled, updateTaskStatus.fulfilled, deleteTask.fulfilled),
    effect: (_, api) => {
      api.dispatch(dashboardInvalidated());
    },
  });

  // 4. Auth → Notifications: load the inbox once the user is known.
  startListening({
    matcher: isAnyOf(login.fulfilled, restoreSession.fulfilled),
    effect: (_, api) => {
      void api.dispatch(fetchNotifications());
    },
  });

  // 5. Settings → Core: persist preferences and reconfigure the network layer.
  startListening({
    predicate: (action, current, previous) => action.type.startsWith('settings/') && current.settings !== previous.settings,
    effect: async (_, api) => {
      const { settings } = api.getState();
      api.extra.storage.set('settings', settings);
      api.extra.network.configure(settings.developer);
    },
  });
}
