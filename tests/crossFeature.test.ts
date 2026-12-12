import { login, logout } from '@/features/auth';
import { fetchProjects, updateTaskStatus } from '@/features/projects';
import { fetchDashboard } from '@/features/dashboard';
import { fetchTasks } from '@/features/projects/model/projectsSlice';
import { setupStore, flush } from './helpers';

async function loggedInWithTasks() {
  const ctx = setupStore();
  await ctx.store.dispatch(login({ email: 'demo@aitu.edu.kz', password: 'password123' }));
  await flush();
  await ctx.store.dispatch(fetchProjects());
  await ctx.store.dispatch(fetchTasks('p1'));
  await ctx.store.dispatch(fetchDashboard());
  return ctx;
}

describe('communication between independent features (app listeners)', () => {
  it('login triggers loading of notifications', async () => {
    const { store } = await loggedInWithTasks();
    await flush();
    expect(store.getState().notifications.status).toBe('succeeded');
    expect(store.getState().notifications.items.ids.length).toBeGreaterThan(0);
  });

  it('completing a task → notification + toast + dashboard invalidated', async () => {
    const { store } = await loggedInWithTasks();
    expect(store.getState().dashboard.stale).toBe(false);
    const task = Object.values(store.getState().projects.tasks.entities).find((t) => t.status !== 'done')!;

    await store.dispatch(updateTaskStatus({ task, status: 'done' }));

    const state = store.getState();
    const notes = Object.values(state.notifications.items.entities);
    expect(notes.some((n) => n.title === 'Task completed' && n.message.includes(task.title))).toBe(true);
    expect(state.notifications.toasts).toHaveLength(1);
    expect(state.dashboard.stale).toBe(true);
  });

  it('respects Settings: no notification when task updates are disabled', async () => {
    const { store } = await loggedInWithTasks();
    store.dispatch({ type: 'settings/notificationPrefsChanged', payload: { taskUpdates: false } });
    const before = store.getState().notifications.items.ids.length;
    const task = Object.values(store.getState().projects.tasks.entities).find((t) => t.status !== 'done')!;
    await store.dispatch(updateTaskStatus({ task, status: 'done' }));
    expect(store.getState().notifications.items.ids.length).toBe(before);
  });

  it('settings are persisted through the injected StorageService', async () => {
    const { store, services } = setupStore();
    store.dispatch({ type: 'settings/themeChanged', payload: 'dark' });
    await flush();
    expect(services.storage.get<{ theme: string }>('settings')?.theme).toBe('dark');
  });

  it('logout resets feature state but keeps user settings', async () => {
    const { store } = await loggedInWithTasks();
    store.dispatch({ type: 'settings/themeChanged', payload: 'dark' });
    await store.dispatch(logout());
    const s = store.getState();
    expect(s.auth.user).toBeNull();
    expect(s.projects.projects.ids).toHaveLength(0);
    expect(s.dashboard.summary).toBeNull();
    expect(s.settings.theme).toBe('dark');
  });
});
