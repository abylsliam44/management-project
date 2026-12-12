import { useSelector } from 'react-redux';
import { useService } from '@/core';
import { useThunkDispatch } from '@/shared';
import {
  developerOptionsChanged,
  languageChanged,
  notificationPrefsChanged,
  selectSettings,
  settingsReset,
  themeChanged,
} from '../model/settingsSlice';
import { SettingsView } from '../ui/SettingsView';

export function SettingsContainer() {
  const dispatch = useThunkDispatch();
  const settings = useSelector(selectSettings);
  const network = useService('network'); // injected through React Context

  return (
    <SettingsView
      settings={settings}
      networkSupported={network.supported}
      onTheme={(t) => dispatch(themeChanged(t))}
      onLanguage={(l) => dispatch(languageChanged(l))}
      onNotifications={(p) => dispatch(notificationPrefsChanged(p))}
      onDeveloper={(p) => dispatch(developerOptionsChanged(p))}
      onResetData={() => {
        network.resetData();
        window.location.reload();
      }}
      onResetSettings={() => dispatch(settingsReset())}
    />
  );
}
