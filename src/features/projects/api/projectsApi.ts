import type { HttpClient } from '@/core';
import type { NewProject, NewTask, Project, Task } from '../model/types';

export interface ProjectsApi {
  list(): Promise<Project[]>;
  create(data: NewProject): Promise<Project>;
  tasks(projectId: string): Promise<Task[]>;
  createTask(projectId: string, data: NewTask): Promise<Task>;
  updateTask(taskId: string, patch: Partial<Task>): Promise<Task>;
  deleteTask(taskId: string): Promise<{ id: string }>;
}

export function createProjectsApi(http: HttpClient): ProjectsApi {
  return {
    list: () => http.get('/projects'),
    create: (data) => http.post('/projects', data),
    tasks: (id) => http.get(`/projects/${encodeURIComponent(id)}/tasks`),
    createTask: (id, data) => http.post(`/projects/${encodeURIComponent(id)}/tasks`, data),
    updateTask: (id, patch) => http.patch(`/tasks/${encodeURIComponent(id)}`, patch),
    deleteTask: (id) => http.delete(`/tasks/${encodeURIComponent(id)}`),
  };
}
