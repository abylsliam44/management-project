/**
 * HttpClient — the single abstraction every feature API depends on.
 * Feature modules never call fetch() directly; they receive an HttpClient
 * through dependency injection, so the transport (mock / REST) can be swapped
 * without touching business logic.
 */
export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export interface HttpClient {
  get<T>(path: string): Promise<T>;
  post<T>(path: string, body?: unknown): Promise<T>;
  patch<T>(path: string, body?: unknown): Promise<T>;
  delete<T>(path: string): Promise<T>;
  setAuthToken(token: string | null): void;
}

export type Transport = (method: HttpMethod, path: string, body: unknown, token: string | null) => Promise<{ status: number; body: unknown }>;

import { ApiError } from './ApiError';

/** Builds an HttpClient on top of any transport (fetch, mock server, test double). */
export function createHttpClient(transport: Transport): HttpClient {
  let token: string | null = null;

  async function request<T>(method: HttpMethod, path: string, body?: unknown): Promise<T> {
    let res: { status: number; body: unknown };
    try {
      res = await transport(method, path, body, token);
    } catch (e) {
      throw new ApiError(e instanceof Error ? e.message : 'Network error', 0);
    }
    if (res.status >= 400) {
      const message = (res.body as { message?: string } | null)?.message ?? `Request failed with status ${res.status}`;
      throw new ApiError(message, res.status, res.body);
    }
    return res.body as T;
  }

  return {
    get: (p) => request('GET', p),
    post: (p, b) => request('POST', p, b),
    patch: (p, b) => request('PATCH', p, b),
    delete: (p) => request('DELETE', p),
    setAuthToken: (t) => {
      token = t;
    },
  };
}

/** Real REST transport based on fetch(). */
export function fetchTransport(baseUrl: string): Transport {
  return async (method, path, body, token) => {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined || method === 'GET' ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null };
  };
}
