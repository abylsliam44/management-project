import { EmptyState } from '@/shared';
import type { Project } from '../model/types';
import { ProjectCard } from './ProjectCard';

export function ProjectList({ projects }: { projects: Project[] }) {
  if (!projects.length) return <EmptyState title="No projects yet" text="Create your first project to start tracking tasks." />;
  return (
    <div className="grid grid--cards">
      {projects.map((p) => (
        <ProjectCard key={p.id} project={p} />
      ))}
    </div>
  );
}
