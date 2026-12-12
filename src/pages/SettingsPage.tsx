import { SettingsContainer } from '@/features/settings';
import { PageHeader, useDocumentTitle } from '@/shared';

export function SettingsPage() {
  useDocumentTitle('Settings');
  return (
    <>
      <PageHeader title="Settings" subtitle="Preferences are saved in your browser" />
      <SettingsContainer />
    </>
  );
}
