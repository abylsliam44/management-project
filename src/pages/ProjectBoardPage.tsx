import { useParams } from 'react-router-dom';
import { ProjectBoardContainer } from '@/features/projects';

export function ProjectBoardPage() {
  const { projectId = '' } = useParams();
  return <ProjectBoardContainer key={projectId} projectId={projectId} />;
}
