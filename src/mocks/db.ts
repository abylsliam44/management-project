/**
 * In-memory "backend database" used by the mock REST server.
 * It deliberately declares its own DTO types: this mirrors a real backend
 * contract and keeps the mock independent from frontend feature modules.
 */
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'manager' | 'member';
  position: string;
  avatarColor: string;
}
export interface ProjectRecord {
  id: string;
  name: string;
  description: string;
  color: string;
  ownerId: string;
  createdAt: string;
  dueDate: string;
}
export interface TaskRecord {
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
export interface NotificationRecord {
  id: string;
  userId: string;
  type: 'info' | 'success' | 'warning';
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}
export interface Database {
  users: UserRecord[];
  projects: ProjectRecord[];
  tasks: TaskRecord[];
  notifications: NotificationRecord[];
  sessions: Record<string, string>; // token -> userId
}

const DAY = 24 * 60 * 60 * 1000;

/** Small deterministic PRNG so the seed data is identical on every run. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TASK_TITLES = [
  'Design login screen', 'Set up CI pipeline', 'Write API contract', 'Implement JWT refresh',
  'Create dashboard widgets', 'Fix chart tooltip overflow', 'Add pagination to task list',
  'Accessibility audit', 'Write unit tests for slices', 'Refactor notification service',
  'Prepare sprint demo', 'Optimize bundle size', 'Translate UI to Kazakh', 'Review pull requests',
  'Configure error monitoring', 'Database index tuning', 'User interviews', 'Update onboarding flow',
  'Dark theme polish', 'Export report to CSV', 'Load testing', 'Security review',
  'Document architecture', 'Migrate to Vite 5', 'Kanban drag & drop',
];

export function createSeedDatabase(now = Date.now()): Database {
  const rnd = mulberry32(42);
  const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rnd() * arr.length)];

  const users: UserRecord[] = [
    { id: 'u1', name: 'Aruzhan Sadykova', email: 'demo@aitu.edu.kz', password: 'password123', role: 'manager', position: 'Frontend Team Lead', avatarColor: '#4f46e5' },
    { id: 'u2', name: 'Daniyar Bekov', email: 'daniyar@aitu.edu.kz', password: 'password123', role: 'member', position: 'Backend Developer', avatarColor: '#0891b2' },
    { id: 'u3', name: 'Madina Omarova', email: 'madina@aitu.edu.kz', password: 'password123', role: 'member', position: 'UI/UX Designer', avatarColor: '#db2777' },
  ];

  const projects: ProjectRecord[] = [
    { id: 'p1', name: 'Campus Portal Redesign', description: 'New student portal with modular SPA architecture.', color: '#4f46e5', ownerId: 'u1', createdAt: new Date(now - 40 * DAY).toISOString(), dueDate: new Date(now + 20 * DAY).toISOString() },
    { id: 'p2', name: 'Analytics Platform', description: 'Real-time dashboards for course performance.', color: '#0891b2', ownerId: 'u1', createdAt: new Date(now - 30 * DAY).toISOString(), dueDate: new Date(now + 35 * DAY).toISOString() },
    { id: 'p3', name: 'Mobile Companion App', description: 'React Native client sharing the domain layer.', color: '#db2777', ownerId: 'u2', createdAt: new Date(now - 18 * DAY).toISOString(), dueDate: new Date(now + 50 * DAY).toISOString() },
    { id: 'p4', name: 'DevOps Automation', description: 'CI/CD, preview environments and monitoring.', color: '#16a34a', ownerId: 'u2', createdAt: new Date(now - 25 * DAY).toISOString(), dueDate: new Date(now - 2 * DAY).toISOString() },
  ];

  const statuses: TaskStatus[] = ['todo', 'in_progress', 'review', 'done', 'done'];
  const priorities: TaskPriority[] = ['low', 'medium', 'medium', 'high'];
  const tasks: TaskRecord[] = [];
  let n = 1;
  for (const p of projects) {
    const count = 8 + Math.floor(rnd() * 5);
    for (let i = 0; i < count; i++) {
      const createdAt = now - Math.floor(rnd() * 14) * DAY - Math.floor(rnd() * DAY);
      const status = pick(statuses);
      const completedAt = status === 'done' ? Math.min(now, createdAt + Math.floor(1 + rnd() * 5) * DAY) : null;
      tasks.push({
        id: `t${n++}`,
        projectId: p.id,
        title: pick(TASK_TITLES),
        description: 'Auto-generated demo task.',
        status,
        priority: pick(priorities),
        assigneeId: pick(users).id,
        dueDate: new Date(createdAt + Math.floor(3 + rnd() * 20) * DAY).toISOString(),
        createdAt: new Date(createdAt).toISOString(),
        completedAt: completedAt ? new Date(completedAt).toISOString() : null,
      });
    }
  }

  const notifications: NotificationRecord[] = [
    { id: 'n1', userId: 'u1', type: 'info', title: 'Welcome to TaskFlow', message: 'Your workspace is ready. Explore projects and analytics.', createdAt: new Date(now - 2 * DAY).toISOString(), read: true },
    { id: 'n2', userId: 'u1', type: 'warning', title: 'Deadline passed', message: '"DevOps Automation" is past its due date.', createdAt: new Date(now - DAY).toISOString(), read: false },
    { id: 'n3', userId: 'u1', type: 'success', title: 'Review approved', message: 'Madina approved your design review.', createdAt: new Date(now - 3 * 60 * 60 * 1000).toISOString(), read: false },
  ];

  return { users, projects, tasks, notifications, sessions: {} };
}
