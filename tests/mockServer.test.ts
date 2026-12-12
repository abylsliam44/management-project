import { createMockServer } from '@/mocks/server';

describe('mock REST server', () => {
  const server = createMockServer({ latencyMs: 0 });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await server.handle({ method: 'GET', path: '/projects' });
    expect(res.status).toBe(401);
  });

  it('logs in with valid credentials and serves protected routes', async () => {
    const login = await server.handle({ method: 'POST', path: '/auth/login', body: { email: 'demo@aitu.edu.kz', password: 'password123' } });
    expect(login.status).toBe(200);
    const { token, user } = login.body as { token: string; user: Record<string, unknown> };
    expect(user).not.toHaveProperty('password');
    const projects = await server.handle({ method: 'GET', path: '/projects', token });
    expect(projects.status).toBe(200);
    expect((projects.body as unknown[]).length).toBe(4);
  });

  it('validates input with 422', async () => {
    const { body } = await server.handle({ method: 'POST', path: '/auth/login', body: { email: 'demo@aitu.edu.kz', password: 'password123' } });
    const res = await server.handle({ method: 'POST', path: '/projects', body: { name: 'x' }, token: (body as { token: string }).token });
    expect(res.status).toBe(422);
  });

  it('simulates failures when failureRate = 1', async () => {
    const failing = createMockServer({ latencyMs: 0, failureRate: 1 });
    const res = await failing.handle({ method: 'GET', path: '/projects', token: 'x' });
    expect(res.status).toBe(503);
  });
});
