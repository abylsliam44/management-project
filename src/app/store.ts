import { combineReducers, configureStore, createListenerMiddleware, type UnknownAction } from '@reduxjs/toolkit';
import { authReducer, logout } from '@/features/auth';
import { projectsReducer } from '@/features/projects';
import { dashboardReducer } from '@/features/dashboard';
import { notificationsReducer } from '@/features/notifications';
import { hydrateSettings, settingsReducer, type SettingsState } from '@/features/settings';
import type { AppServices } from './container';
import { registerListeners } from './listeners';

const featureReducers = combineReducers({
  auth: authReducer,
  projects: projectsReducer,
  dashboard: dashboardReducer,
  notifications: notificationsReducer,
  settings: settingsReducer,
});

export type RootState = ReturnType<typeof featureReducers>;

/** On logout every feature returns to its initial state, except user preferences. */
const rootReducer: typeof featureReducers = (state, action: UnknownAction) => {
  if (logout.fulfilled.match(action) && state) {
    return featureReducers({ settings: state.settings }, action);
  }
  return featureReducers(state, action);
};

export function makeStore(services: AppServices) {
  const listener = createListenerMiddleware({ extra: services });
  const settings = hydrateSettings(services.storage.get<SettingsState>('settings'));
  services.network.configure(settings.developer);

  const store = configureStore({
    reducer: rootReducer,
    preloadedState: { settings } as Partial<RootState>,
    middleware: (gDM) =>
      gDM({
        thunk: { extraArgument: services }, // ← dependency injection for all thunks
      }).prepend(listener.middleware),
  });

  registerListeners(listener.startListening.withTypes<RootState, AppDispatch, AppServices>());
  return store;
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
