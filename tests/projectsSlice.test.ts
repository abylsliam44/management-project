import { fetchProjects, updateTaskStatus } from '@/features/projects';
import { login } from '@/features/auth';
import { fetchTasks } from '@/features/projects/model/projectsSlice';
import { setupStore } from './helpers';

describe('projects slice — async state & optimistic updates', () => {
  it('goes idle → loading → succeeded when fetching projects', async () => {
    const { store } = setupStore();
    await store.dispatch(login({ email: 'demo@aitu.edu.kz', password: 'password123' }));
    expect(store.getState().projects.list.status).toBe('idle');
    const p = store.dispatch(fetchProjects());
    expect(store.getState().projects.list.status).toBe('loading');
    await p;
    expect(store.getState().projects.list.status).toBe('succeeded');
    expect(store.getState().projects.projects.ids).toHaveLength(4);
  });

  it('stores an error message when the request fails', async () => {
    const { store, server } = setupStore();
    await store.dispatch(login({ email: 'demo@aitu.edu.kz', password: 'password123' }));
    server.configure({ failureRate: 1 });
    await store.dispatch(fetchProjects());
    const { list } = store.getState().projects;
    expect(list.status).toBe('failed');
    expect(list.error).toMatch(/simulated failure/);
  });

  it('applies status change optimistically and rolls back on failure', async () => {
    const { store, server } = setupStore();
    await store.dispatch(login({ email: 'demo@aitu.edu.kz', password: 'password123' }));
    await store.dispatch(fetchProjects());
    await store.dispatch(fetchTasks('p1'));
    const task = Object.values(store.getState().projects.tasks.entities).find((t) => t.projectId === 'p1' && t.status !== 'done')!;

    server.configure({ failureRate: 1 });
    const pending = store.dispatch(updateTaskStatus({ task, status: 'done' }));
    expect(store.getState().projects.tasks.entities[task.id].status).toBe('done'); // optimistic
    await pending;
    expect(store.getState().projects.tasks.entities[task.id].status).toBe(task.status); // rolled back
    expect(store.getState().projects.mutation.status).toBe('failed');
  });
});
