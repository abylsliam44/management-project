import { createAsyncThunk, createEntityAdapter, createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { toErrorMessage } from '@/core';
import { failWith, initialAsyncState, startLoading, succeed, type AsyncState } from '@/shared';
import type { ProjectsApi } from '../api/projectsApi';
import type { NewProject, NewTask, Project, Task, TaskFilters, TaskStatus } from './types';

export interface ProjectsDeps {
  projectsApi: ProjectsApi;
}

// Normalised storage: O(1) lookup by id, no duplicated objects.
const projectsAdapter = createEntityAdapter<Project>({ sortComparer: (a, b) => a.name.localeCompare(b.name) });
const tasksAdapter = createEntityAdapter<Task>({ sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt) });

export interface ProjectsState {
  projects: ReturnType<typeof projectsAdapter.getInitialState>;
  tasks: ReturnType<typeof tasksAdapter.getInitialState>;
  list: AsyncState;
  tasksByProject: Record<string, AsyncState>;
  mutation: AsyncState;
  filters: TaskFilters;
}

const initialState: ProjectsState = {
  projects: projectsAdapter.getInitialState(),
  tasks: tasksAdapter.getInitialState(),
  list: { ...initialAsyncState },
  tasksByProject: {},
  mutation: { ...initialAsyncState },
  filters: { search: '', priority: 'all' },
};

type ProjectsRoot = { projects: ProjectsState };
const createThunk = createAsyncThunk.withTypes<{ extra: ProjectsDeps; state: ProjectsRoot; rejectValue: string }>();

const wrap = async <T,>(fn: () => Promise<T>, reject: (m: string) => unknown) => {
  try {
    return await fn();
  } catch (e) {
    return reject(toErrorMessage(e)) as never;
  }
};

export const fetchProjects = createThunk(
  'projects/fetchAll',
  (_: void, { extra, rejectWithValue }) => wrap(() => extra.projectsApi.list(), rejectWithValue),
  // Deduplicate concurrent requests → predictable state.
  { condition: (_, { getState }) => getState().projects.list.status !== 'loading' },
);

export const createProject = createThunk('projects/create', (data: NewProject, { extra, rejectWithValue }) =>
  wrap(() => extra.projectsApi.create(data), rejectWithValue),
);

export const fetchTasks = createThunk(
  'projects/fetchTasks',
  (projectId: string, { extra, rejectWithValue }) => wrap(() => extra.projectsApi.tasks(projectId), rejectWithValue),
  { condition: (projectId, { getState }) => getState().projects.tasksByProject[projectId]?.status !== 'loading' },
);

export const createTask = createThunk(
  'projects/createTask',
  ({ projectId, data }: { projectId: string; data: NewTask }, { extra, rejectWithValue }) =>
    wrap(() => extra.projectsApi.createTask(projectId, data), rejectWithValue),
);

/**
 * Optimistic update: the reducer moves the task immediately on `pending`
 * and rolls back on `rejected` using `previousStatus` from the thunk arg.
 */
export const updateTaskStatus = createThunk(
  'projects/updateTaskStatus',
  ({ task, status }: { task: Task; status: TaskStatus }, { extra, rejectWithValue }) =>
    wrap(() => extra.projectsApi.updateTask(task.id, { status }), rejectWithValue),
);

export const deleteTask = createThunk('projects/deleteTask', (task: Task, { extra, rejectWithValue }) =>
  wrap(() => extra.projectsApi.deleteTask(task.id), rejectWithValue),
);

function adjustCounters(state: ProjectsState, projectId: string, delta: { total?: number; done?: number }) {
  const p = state.projects.entities[projectId];
  if (!p) return;
  p.taskCount += delta.total ?? 0;
  p.doneCount += delta.done ?? 0;
}

const projectsSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    filtersChanged(state, action: PayloadAction<Partial<TaskFilters>>) {
      Object.assign(state.filters, action.payload);
    },
    mutationErrorDismissed(state) {
      state.mutation = { ...initialAsyncState };
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchProjects.pending, (s) => startLoading(s.list))
      .addCase(fetchProjects.fulfilled, (s, a) => {
        succeed(s.list);
        projectsAdapter.setAll(s.projects, a.payload);
      })
      .addCase(fetchProjects.rejected, (s, a) => {
        if (!a.meta.condition) failWith(s.list, a.payload ?? a.error.message);
      })

      .addCase(createProject.pending, (s) => startLoading(s.mutation))
      .addCase(createProject.fulfilled, (s, a) => {
        succeed(s.mutation);
        projectsAdapter.addOne(s.projects, a.payload);
      })
      .addCase(createProject.rejected, (s, a) => failWith(s.mutation, a.payload))

      .addCase(fetchTasks.pending, (s, a) => {
        s.tasksByProject[a.meta.arg] ??= { ...initialAsyncState };
        startLoading(s.tasksByProject[a.meta.arg]);
      })
      .addCase(fetchTasks.fulfilled, (s, a) => {
        succeed(s.tasksByProject[a.meta.arg]);
        const stale = Object.values(s.tasks.entities).filter((t) => t.projectId === a.meta.arg).map((t) => t.id);
        tasksAdapter.removeMany(s.tasks, stale);
        tasksAdapter.upsertMany(s.tasks, a.payload);
      })
      .addCase(fetchTasks.rejected, (s, a) => {
        if (!a.meta.condition) failWith(s.tasksByProject[a.meta.arg], a.payload ?? a.error.message);
      })

      .addCase(createTask.pending, (s) => startLoading(s.mutation))
      .addCase(createTask.fulfilled, (s, a) => {
        succeed(s.mutation);
        tasksAdapter.addOne(s.tasks, a.payload);
        adjustCounters(s, a.payload.projectId, { total: 1 });
      })
      .addCase(createTask.rejected, (s, a) => failWith(s.mutation, a.payload))

      .addCase(updateTaskStatus.pending, (s, a) => {
        const { task, status } = a.meta.arg;
        tasksAdapter.updateOne(s.tasks, { id: task.id, changes: { status } });
        adjustCounters(s, task.projectId, { done: (status === 'done' ? 1 : 0) - (task.status === 'done' ? 1 : 0) });
      })
      .addCase(updateTaskStatus.fulfilled, (s, a) => {
        succeed(s.mutation);
        tasksAdapter.upsertOne(s.tasks, a.payload);
      })
      .addCase(updateTaskStatus.rejected, (s, a) => {
        const { task, status } = a.meta.arg; // rollback
        tasksAdapter.updateOne(s.tasks, { id: task.id, changes: { status: task.status } });
        adjustCounters(s, task.projectId, { done: (task.status === 'done' ? 1 : 0) - (status === 'done' ? 1 : 0) });
        failWith(s.mutation, `Could not move "${task.title}": ${a.payload ?? 'error'}`);
      })

      .addCase(deleteTask.fulfilled, (s, a) => {
        tasksAdapter.removeOne(s.tasks, a.meta.arg.id);
        adjustCounters(s, a.meta.arg.projectId, { total: -1, done: a.meta.arg.status === 'done' ? -1 : 0 });
      })
      .addCase(deleteTask.rejected, (s, a) => failWith(s.mutation, a.payload));
  },
});

export const { filtersChanged, mutationErrorDismissed } = projectsSlice.actions;
export const projectsReducer = projectsSlice.reducer;

// ---------------- selectors ----------------
const projectSelectors = projectsAdapter.getSelectors((s: ProjectsRoot) => s.projects.projects);
const taskSelectors = tasksAdapter.getSelectors((s: ProjectsRoot) => s.projects.tasks);

export const selectAllProjects = projectSelectors.selectAll;
export const selectProjectById = (s: ProjectsRoot, id: string) => projectSelectors.selectById(s, id);
export const selectProjectsListState = (s: ProjectsRoot) => s.projects.list;
export const selectMutationState = (s: ProjectsRoot) => s.projects.mutation;
export const selectTaskFilters = (s: ProjectsRoot) => s.projects.filters;
export const selectTasksState = (s: ProjectsRoot, projectId: string) => s.projects.tasksByProject[projectId] ?? initialAsyncState;

/** Memoised: filtered tasks of one project grouped by Kanban column. */
export const selectBoard = createSelector(
  [taskSelectors.selectAll, selectTaskFilters, (_: ProjectsRoot, projectId: string) => projectId],
  (tasks, filters, projectId) => {
    const q = filters.search.trim().toLowerCase();
    const visible = tasks.filter(
      (t) =>
        t.projectId === projectId &&
        (filters.priority === 'all' || t.priority === filters.priority) &&
        (!q || t.title.toLowerCase().includes(q)),
    );
    const columns: Record<TaskStatus, Task[]> = { todo: [], in_progress: [], review: [], done: [] };
    for (const t of visible) columns[t.status].push(t);
    return { columns, total: visible.length };
  },
);
