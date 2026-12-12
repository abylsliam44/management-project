/**
 * React Context based dependency injection for non-Redux consumers.
 * Redux thunks receive services through `thunk.extraArgument`; components
 * that need an infrastructure service directly (e.g. network dev controls)
 * use this context instead of importing a singleton.
 */
import { createContext, useContext, type ReactNode } from 'react';
import type { HttpClient } from '../api/httpClient';
import type { NetworkControls } from '../api/networkControls';
import type { StorageService } from '../storage/storage';

export interface CoreServices {
  http: HttpClient;
  storage: StorageService;
  network: NetworkControls;
}

const ServicesContext = createContext<CoreServices | null>(null);

export function ServicesProvider({ services, children }: { services: CoreServices; children: ReactNode }) {
  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
}

export function useService<K extends keyof CoreServices>(key: K): CoreServices[K] {
  const ctx = useContext(ServicesContext);
  if (!ctx) throw new Error('useService must be used inside <ServicesProvider>');
  return ctx[key];
}
