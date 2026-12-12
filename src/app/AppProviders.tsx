import { useEffect, useState, type ReactNode } from 'react';
import { Provider } from 'react-redux';
import { ServicesProvider } from '@/core';
import { restoreSession } from '@/features/auth';
import { createServices, type AppServices } from './container';
import { makeStore, type AppStore } from './store';

/** Creates services + store once and exposes them to the React tree. */
export function AppProviders({ children, services: injected }: { children: ReactNode; services?: AppServices }) {
  const [{ services, store }] = useState<{ services: AppServices; store: AppStore }>(() => {
    const services = injected ?? createServices();
    return { services, store: makeStore(services) };
  });

  useEffect(() => {
    void store.dispatch(restoreSession());
  }, [store]);

  return (
    <ServicesProvider services={services}>
      <Provider store={store}>{children}</Provider>
    </ServicesProvider>
  );
}
