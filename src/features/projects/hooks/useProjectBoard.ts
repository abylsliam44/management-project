import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useDebounce, useThunkDispatch } from '@/shared';
import {
  createTask,
  deleteTask,
  fetchProjects,
  fetchTasks,
  filtersChanged,
  mutationErrorDismissed,
  selectBoard,
  selectMutationState,
  selectProjectById,
  selectTaskFilters,
  selectTasksState,
  updateTaskStatus,
} from '../model/projectsSlice';
import type { NewTask, Task, TaskFilters, TaskStatus } from '../model/types';

type Root = Parameters<typeof selectBoard>[0];

export function useProjectBoard(projectId: string) {
  const dispatch = useThunkDispatch();
  const project = useSelector((s: Root) => selectProjectById(s, projectId));
  const tasksState = useSelector((s: Root) => selectTasksState(s, projectId));
  const board = useSelector((s: Root) => selectBoard(s, projectId));
  const mutation = useSelector(selectMutationState);
  const filters = useSelector(selectTaskFilters);

  // Search input is local & debounced; only the settled value goes to the store.
  const [search, setSearch] = useState(filters.search);
  const debounced = useDebounce(search, 250);
  useEffect(() => {
    dispatch(filtersChanged({ search: debounced }));
  }, [debounced, dispatch]);

  const reload = useCallback(() => dispatch(fetchTasks(projectId)), [dispatch, projectId]);
  useEffect(() => {
    void reload();
    if (!project) void dispatch(fetchProjects());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reload]);

  return {
    project,
    tasksState,
    board,
    mutation,
    filters: { ...filters, search },
    reload,
    setSearch,
    setPriority: useCallback((priority: TaskFilters['priority']) => dispatch(filtersChanged({ priority })), [dispatch]),
    moveTask: useCallback((task: Task, status: TaskStatus) => dispatch(updateTaskStatus({ task, status })), [dispatch]),
    removeTask: useCallback((task: Task) => dispatch(deleteTask(task)), [dispatch]),
    addTask: useCallback((data: NewTask) => dispatch(createTask({ projectId, data })).unwrap(), [dispatch, projectId]),
    dismissError: useCallback(() => dispatch(mutationErrorDismissed()), [dispatch]),
  };
}
