export interface AnalyticsSummary {
  totals: { projects: number; tasks: number; completed: number; overdue: number };
  byStatus: Array<{ status: 'todo' | 'in_progress' | 'review' | 'done'; count: number }>;
  byPriority: Array<{ priority: 'low' | 'medium' | 'high'; count: number }>;
  activity: Array<{ date: string; created: number; completed: number }>;
  projectProgress: Array<{ projectId: string; name: string; color: string; progress: number }>;
  generatedAt: string;
}
