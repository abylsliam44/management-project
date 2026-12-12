// Public API of the projects feature.
export { createProjectsApi, type ProjectsApi } from './api/projectsApi';
export {
  projectsReducer,
  fetchProjects,
  createProject,
  createTask,
  updateTaskStatus,
  deleteTask,
  selectAllProjects,
  type ProjectsState,
  type ProjectsDeps,
} from './model/projectsSlice';
export type { Project, Task, TaskStatus } from './model/types';
export { ProjectsContainer } from './containers/ProjectsContainer';
export { ProjectBoardContainer } from './containers/ProjectBoardContainer';
