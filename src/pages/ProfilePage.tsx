import { ProfileContainer } from '@/features/auth';
import { PageHeader, useDocumentTitle } from '@/shared';

export function ProfilePage() {
  useDocumentTitle('Profile');
  return (
    <>
      <PageHeader title="Profile" subtitle="Manage your personal information" />
      <ProfileContainer />
    </>
  );
}
