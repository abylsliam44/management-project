/**
 * Mock REST server. Emulates an HTTP backend in the browser:
 * route matching, JSON bodies, auth tokens, status codes, latency and
 * configurable random failures (to demonstrate error handling in the UI).
 */
import { createSeedDatabase, type Database, type TaskRecord, type TaskStatus } from './db';

export interface MockRequest {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  body?: unknown;
  token?: string | null;
}
export interface MockResponse {
  status: number;
  body: unknown;
}
export interface MockServerConfig {
  latencyMs: number;
  failureRate: number; // 0..1 — probability of a simulated 503
}

type Handler = (ctx: { params: Record<string, string>; body: any; userId: string | null; db: Database }) => MockResponse;

const ok = (body: unknown, status = 200): MockResponse => ({ status, body });
const fail = (status: number, message: string): MockResponse => ({ status, body: { message } });
const uid = (prefix: string) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const publicUser = ({ password: _pw, ...u }: Database['users'][number]) => u;

const DAY = 24 * 60 * 60 * 1000;
const dayKey = (iso: string) => iso.slice(0, 10);

function requireAuth(userId: string | null): MockResponse | null {
  return userId ? null : fail(401, 'Unauthorized');
}

function projectWithStats(db: Database, p: Database['projects'][number]) {
  const tasks = db.tasks.filter((t) => t.projectId === p.id);
  return { ...p, taskCount: tasks.length, doneCount: tasks.filter((t) => t.status === 'done').length };
}

const routes: Array<[MockRequest['method'], string, Handler, boolean?]> = [
  ['POST', '/auth/login', ({ body, db }) => {
    const user = db.users.find((u) => u.email.toLowerCase() === String(body?.email ?? '').toLowerCase());
    if (!user || user.password !== body?.password) return fail(401, 'Invalid email or password');
    const token = uid('tok_');
    db.sessions[token] = user.id;
    return ok({ token, user: publicUser(user) });
  }, true],
  ['GET', '/auth/me', ({ userId, db }) => ok(publicUser(db.users.find((u) => u.id === userId)!))],
  ['PATCH', '/users/me', ({ userId, body, db }) => {
    const user = db.users.find((u) => u.id === userId)!;
    if (body.email !== undefined && !/^\S+@\S+\.\S+$/.test(body.email)) return fail(422, 'Email is not valid');
    if (body.name !== undefined && String(body.name).trim().length < 2) return fail(422, 'Name is too short');
    Object.assign(user, pickDefined(body, ['name', 'email', 'position']));
    return ok(publicUser(user));
  }],
  ['GET', '/users', ({ db }) => ok(db.users.map(publicUser))],

  ['GET', '/projects', ({ db }) => ok(db.projects.map((p) => projectWithStats(db, p)))],
  ['POST', '/projects', ({ body, userId, db }) => {
    if (!body?.name || String(body.name).trim().length < 3) return fail(422, 'Project name must be at least 3 characters');
    const project = {
      id: uid('p_'), name: String(body.name).trim(), description: String(body.description ?? ''),
      color: body.color ?? '#4f46e5', ownerId: userId!, createdAt: new Date().toISOString(),
      dueDate: body.dueDate ?? new Date(Date.now() + 30 * DAY).toISOString(),
    };
    db.projects.push(project);
    return ok(projectWithStats(db, project), 201);
  }],
  ['GET', '/projects/:id', ({ params, db }) => {
    const p = db.projects.find((x) => x.id === params.id);
    return p ? ok(projectWithStats(db, p)) : fail(404, 'Project not found');
  }],
  ['GET', '/projects/:id/tasks', ({ params, db }) => {
    if (!db.projects.some((p) => p.id === params.id)) return fail(404, 'Project not found');
    return ok(db.tasks.filter((t) => t.projectId === params.id));
  }],
  ['POST', '/projects/:id/tasks', ({ params, body, userId, db }) => {
    if (!db.projects.some((p) => p.id === params.id)) return fail(404, 'Project not found');
    if (!body?.title || String(body.title).trim().length < 3) return fail(422, 'Task title must be at least 3 characters');
    const task: TaskRecord = {
      id: uid('t_'), projectId: params.id, title: String(body.title).trim(), description: String(body.description ?? ''),
      status: 'todo', priority: body.priority ?? 'medium', assigneeId: body.assigneeId ?? userId!,
      dueDate: body.dueDate ?? new Date(Date.now() + 7 * DAY).toISOString(), createdAt: new Date().toISOString(), completedAt: null,
    };
    db.tasks.push(task);
    return ok(task, 201);
  }],
  ['PATCH', '/tasks/:id', ({ params, body, db }) => {
    const task = db.tasks.find((t) => t.id === params.id);
    if (!task) return fail(404, 'Task not found');
    const patch = pickDefined(body, ['title', 'description', 'status', 'priority', 'assigneeId', 'dueDate']) as Partial<TaskRecord>;
    if (patch.status && patch.status !== task.status) {
      task.completedAt = patch.status === 'done' ? new Date().toISOString() : null;
    }
    Object.assign(task, patch);
    return ok(task);
  }],
  ['DELETE', '/tasks/:id', ({ params, db }) => {
    const idx = db.tasks.findIndex((t) => t.id === params.id);
    if (idx < 0) return fail(404, 'Task not found');
    db.tasks.splice(idx, 1);
    return ok({ id: params.id });
  }],

  ['GET', '/analytics/summary', ({ db }) => {
    const now = Date.now();
    const statuses: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];
    const activity = Array.from({ length: 14 }, (_, i) => {
      const date = dayKey(new Date(now - (13 - i) * DAY).toISOString());
      return {
        date,
        created: db.tasks.filter((t) => dayKey(t.createdAt) === date).length,
        completed: db.tasks.filter((t) => t.completedAt && dayKey(t.completedAt) === date).length,
      };
    });
    return ok({
      totals: {
        projects: db.projects.length,
        tasks: db.tasks.length,
        completed: db.tasks.filter((t) => t.status === 'done').length,
        overdue: db.tasks.filter((t) => t.status !== 'done' && Date.parse(t.dueDate) < now).length,
      },
      byStatus: statuses.map((status) => ({ status, count: db.tasks.filter((t) => t.status === status).length })),
      byPriority: (['low', 'medium', 'high'] as const).map((priority) => ({ priority, count: db.tasks.filter((t) => t.priority === priority).length })),
      activity,
      projectProgress: db.projects.map((p) => {
        const s = projectWithStats(db, p);
        return { projectId: p.id, name: p.name, color: p.color, progress: s.taskCount ? Math.round((s.doneCount / s.taskCount) * 100) : 0 };
      }),
      generatedAt: new Date().toISOString(),
    });
  }],

  ['GET', '/notifications', ({ userId, db }) => ok(
    db.notifications.filter((n) => n.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  )],
  ['PATCH', '/notifications/:id', ({ params, body, db }) => {
    const n = db.notifications.find((x) => x.id === params.id);
    if (!n) return fail(404, 'Notification not found');
    n.read = Boolean(body?.read);
    return ok(n);
  }],
  ['POST', '/notifications/read-all', ({ userId, db }) => {
    db.notifications.filter((n) => n.userId === userId).forEach((n) => (n.read = true));
    return ok({ ok: true });
  }],
];

function pickDefined(obj: Record<string, unknown> | undefined, keys: string[]) {
  const out: Record<string, unknown> = {};
  for (const k of keys) if (obj && obj[k] !== undefined) out[k] = obj[k];
  return out;
}

function match(pattern: string, path: string): Record<string, string> | null {
  const a = pattern.split('/').filter(Boolean);
  const b = path.split('?')[0].split('/').filter(Boolean);
  if (a.length !== b.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(':')) params[a[i].slice(1)] = decodeURIComponent(b[i]);
    else if (a[i] !== b[i]) return null;
  }
  return params;
}

export interface MockServerOptions extends Partial<MockServerConfig> {
  /** When set, the database is persisted in localStorage so data survives page reloads. */
  persistKey?: string;
}

function load(key?: string): Database {
  if (key && typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw) as Database;
    } catch {
      /* corrupted — fall back to seed */
    }
  }
  return createSeedDatabase();
}

export function createMockServer({ persistKey, ...initial }: MockServerOptions = {}) {
  let db = load(persistKey);
  const config: MockServerConfig = { latencyMs: 450, failureRate: 0, ...initial };
  const save = () => {
    if (persistKey && typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(persistKey, JSON.stringify(db));
      } catch {
        /* ignore quota errors */
      }
    }
  };

  async function handle(req: MockRequest): Promise<MockResponse> {
    const jitter = config.latencyMs ? Math.random() * config.latencyMs * 0.5 : 0;
    await new Promise((r) => setTimeout(r, config.latencyMs + jitter));

    if (!req.path.startsWith('/auth/') && Math.random() < config.failureRate) {
      return fail(503, 'Service temporarily unavailable (simulated failure)');
    }
    for (const [method, pattern, handler, isPublic] of routes) {
      if (method !== req.method) continue;
      const params = match(pattern, req.path);
      if (!params) continue;
      const userId = req.token ? db.sessions[req.token] ?? null : null;
      if (!isPublic) {
        const denied = requireAuth(userId);
        if (denied) return denied;
      }
      try {
        // structuredClone emulates JSON serialisation: callers never share references with the "DB"
        const res = structuredClone(handler({ params, body: req.body ?? {}, userId, db }));
        if (req.method !== 'GET' && res.status < 400) save();
        return res;
      } catch (e) {
        return fail(500, e instanceof Error ? e.message : 'Internal server error');
      }
    }
    return fail(404, `No route for ${req.method} ${req.path}`);
  }

  return {
    handle,
    configure(patch: Partial<MockServerConfig>) {
      Object.assign(config, patch);
    },
    getConfig: (): MockServerConfig => ({ ...config }),
    reset() {
      const sessions = db.sessions; // keep users logged in
      db = createSeedDatabase();
      db.sessions = sessions;
      save();
    },
  };
}
export type MockServer = ReturnType<typeof createMockServer>;
