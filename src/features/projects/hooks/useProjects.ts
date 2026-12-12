import { useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useThunkDispatch } from '@/shared';
import { createProject, fetchProjects, selectAllProjects, selectProjectsListState, selectMutationState } from '../model/projectsSlice';
import type { NewProject } from '../model/types';

/** Loads projects once per mount and exposes CRUD actions. */
export function useProjects() {
  const dispatch = useThunkDispatch();
  const projects = useSelector(selectAllProjects);
  const listState = useSelector(selectProjectsListState);
  const mutation = useSelector(selectMutationState);

  const reload = useCallback(() => dispatch(fetchProjects()), [dispatch]);
  useEffect(() => {
    void reload();
  }, [reload]);

  return {
    projects,
    listState,
    mutation,
    reload,
    create: useCallback((data: NewProject) => dispatch(createProject(data)).unwrap(), [dispatch]),
  };
}
