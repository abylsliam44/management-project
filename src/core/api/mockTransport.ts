import type { MockServer } from '@/mocks/server';
import type { Transport } from './httpClient';

/** Adapts the in-browser mock server to the HttpClient transport contract. */
export function mockTransport(server: MockServer): Transport {
  return (method, path, body, token) => server.handle({ method, path, body, token });
}
