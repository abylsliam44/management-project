import { ProjectsContainer } from '@/features/projects';
import { useDocumentTitle } from '@/shared';

export function ProjectsPage() {
  useDocumentTitle('Projects');
  return <ProjectsContainer />;
}
