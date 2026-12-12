import { Link } from 'react-router-dom';
import { formatDate, percent } from '@/shared';
import type { Project } from '../model/types';

export function ProjectCard({ project }: { project: Project }) {
  const progress = percent(project.doneCount, project.taskCount);
  const overdue = Date.parse(project.dueDate) < Date.now() && progress < 100;
  return (
    <Link to={`/projects/${project.id}`} className="project-card" style={{ ['--accent' as string]: project.color }}>
      <div className="project-card__stripe" />
      <h3>{project.name}</h3>
      <p className="muted small clamp-2">{project.description || 'No description'}</p>
      <div className="progress" aria-label={`Progress ${progress}%`}>
        <div className="progress__bar" style={{ width: `${progress}%` }} />
      </div>
      <div className="project-card__meta">
        <span>
          {project.doneCount}/{project.taskCount} tasks · {progress}%
        </span>
        <span className={overdue ? 'text-danger' : 'muted'}>Due {formatDate(project.dueDate)}</span>
      </div>
    </Link>
  );
}
