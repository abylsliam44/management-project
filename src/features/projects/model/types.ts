export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  ownerId: string;
  createdAt: string;
  dueDate: string;
  taskCount: number;
  doneCount: number;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: string;
  dueDate: string;
  createdAt: string;
  completedAt: string | null;
}

export interface NewProject {
  name: string;
  description: string;
  color: string;
}
export interface NewTask {
  title: string;
  description: string;
  priority: TaskPriority;
}

export interface TaskFilters {
  search: string;
  priority: TaskPriority | 'all';
}

export const TASK_STATUSES: Array<{ id: TaskStatus; label: string }> = [
  { id: 'todo', label: 'To do' },
  { id: 'in_progress', label: 'In progress' },
  { id: 'review', label: 'Review' },
  { id: 'done', label: 'Done' },
];
