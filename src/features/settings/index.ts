// Public API of the settings feature.
export {
  settingsReducer,
  defaultSettings,
  hydrateSettings,
  selectSettings,
  selectNotificationPrefs,
  type SettingsState,
} from './model/settingsSlice';
export { useThemeSync } from './hooks/useThemeSync';
export { SettingsContainer } from './containers/SettingsContainer';
