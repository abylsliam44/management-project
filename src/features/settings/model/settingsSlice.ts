import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface SettingsState {
  theme: ThemeMode;
  language: 'en' | 'ru' | 'kk';
  notifications: {
    /** Create a notification when a task is completed. */
    taskUpdates: boolean;
    /** Show pop-up toasts in addition to the notification centre. */
    toasts: boolean;
  };
  developer: {
    latencyMs: number;
    failureRate: number;
  };
}

export const defaultSettings: SettingsState = {
  theme: 'system',
  language: 'en',
  notifications: { taskUpdates: true, toasts: true },
  developer: { latencyMs: 450, failureRate: 0 },
};

/** Merges persisted (possibly older) settings with defaults — forward compatible. */
export function hydrateSettings(saved: Partial<SettingsState> | null): SettingsState {
  if (!saved) return defaultSettings;
  return {
    ...defaultSettings,
    ...saved,
    notifications: { ...defaultSettings.notifications, ...saved.notifications },
    developer: { ...defaultSettings.developer, ...saved.developer },
  };
}

const slice = createSlice({
  name: 'settings',
  initialState: defaultSettings,
  reducers: {
    themeChanged(s, a: PayloadAction<ThemeMode>) {
      s.theme = a.payload;
    },
    languageChanged(s, a: PayloadAction<SettingsState['language']>) {
      s.language = a.payload;
    },
    notificationPrefsChanged(s, a: PayloadAction<Partial<SettingsState['notifications']>>) {
      Object.assign(s.notifications, a.payload);
    },
    developerOptionsChanged(s, a: PayloadAction<Partial<SettingsState['developer']>>) {
      Object.assign(s.developer, a.payload);
    },
    settingsReset: () => defaultSettings,
  },
});

export const { themeChanged, languageChanged, notificationPrefsChanged, developerOptionsChanged, settingsReset } = slice.actions;
export const settingsReducer = slice.reducer;

type Root = { settings: SettingsState };
export const selectSettings = (s: Root) => s.settings;
export const selectTheme = (s: Root) => s.settings.theme;
export const selectNotificationPrefs = (s: Root) => s.settings.notifications;
