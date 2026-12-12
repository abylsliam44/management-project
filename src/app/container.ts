/**
 * Composition root / DI container.
 * The ONLY place where concrete implementations are chosen and wired together.
 * Features receive these services through `thunk.extraArgument` (Redux) or
 * the ServicesProvider (React Context) — they never import singletons.
 */
import {
  createHttpClient,
  createLocalStorage,
  env,
  fetchTransport,
  noopNetworkControls,
  type CoreServices,
  type HttpClient,
  type NetworkControls,
  type StorageService,
} from '@/core';
import { mockTransport } from '@/core/api/mockTransport';
import { createMockServer } from '@/mocks/server';
import { createAuthApi, type AuthDeps } from '@/features/auth';
import { createProjectsApi, type ProjectsDeps } from '@/features/projects';
import { createAnalyticsApi, type DashboardDeps } from '@/features/dashboard';
import { createNotificationsApi, type NotificationsDeps } from '@/features/notifications';

/** The container must satisfy every feature's declared dependency contract. */
export type AppServices = CoreServices & AuthDeps & ProjectsDeps & DashboardDeps & NotificationsDeps;

export function createServices(overrides: { http?: HttpClient; storage?: StorageService; network?: NetworkControls } = {}): AppServices {
  let http = overrides.http;
  let network = overrides.network ?? noopNetworkControls;

  if (!http) {
    if (env.apiMode === 'rest') {
      http = createHttpClient(fetchTransport(env.apiUrl));
    } else {
      const server = createMockServer({ persistKey: 'taskflow:mock-db' });
      http = createHttpClient(mockTransport(server));
      network = {
        supported: true,
        configure: (o) => server.configure(o),
        resetData: () => server.reset(),
      };
    }
  }
  const storage = overrides.storage ?? createLocalStorage();

  return {
    http,
    storage,
    network,
    authApi: createAuthApi(http),
    projectsApi: createProjectsApi(http),
    analyticsApi: createAnalyticsApi(http),
    notificationsApi: createNotificationsApi(http),
  };
}
