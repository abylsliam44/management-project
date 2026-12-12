import { createHttpClient, createMemoryStorage } from '@/core';
import { mockTransport } from '@/core/api/mockTransport';
import { createMockServer } from '@/mocks/server';
import { createServices } from '@/app/container';
import { makeStore } from '@/app/store';

/** Builds a fully wired store backed by a zero-latency mock server (DI in action). */
export function setupStore(opts: { failureRate?: number } = {}) {
  const server = createMockServer({ latencyMs: 0, failureRate: opts.failureRate ?? 0 });
  const services = createServices({
    http: createHttpClient(mockTransport(server)),
    storage: createMemoryStorage(),
    network: { supported: true, configure: (o) => server.configure({ ...o, latencyMs: 0 }), resetData: () => server.reset() },
  });
  const store = makeStore(services);
  return { store, server, services };
}

export const flush = () => new Promise((r) => setTimeout(r, 0));
