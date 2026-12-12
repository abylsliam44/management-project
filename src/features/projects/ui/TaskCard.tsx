import { memo } from 'react';
import { Badge, formatDate, type BadgeTone } from '@/shared';
import { TASK_STATUSES, type Task, type TaskStatus } from '../model/types';

const PRIORITY_TONE: Record<Task['priority'], BadgeTone> = { low: 'neutral', medium: 'info', high: 'danger' };

interface Props {
  task: Task;
  onMove: (task: Task, status: TaskStatus) => void;
  onDelete: (task: Task) => void;
}

/** memo(): a status change re-renders only the affected cards. */
export const TaskCard = memo(function TaskCard({ task, onMove, onDelete }: Props) {
  const overdue = task.status !== 'done' && Date.parse(task.dueDate) < Date.now();
  return (
    <article
      className="task-card"
      draggable
      onDragStart={(e) => e.dataTransfer.setData('text/task-id', task.id)}
      aria-label={task.title}
    >
      <div className="task-card__top">
        <Badge tone={PRIORITY_TONE[task.priority]}>{task.priority}</Badge>
        <button className="icon-btn icon-btn--sm" aria-label={`Delete ${task.title}`} onClick={() => onDelete(task)}>
          ×
        </button>
      </div>
      <p className="task-card__title">{task.title}</p>
      <div className="task-card__bottom">
        <span className={overdue ? 'text-danger small' : 'muted small'}>{formatDate(task.dueDate, { day: '2-digit', month: 'short' })}</span>
        <select
          className="mini-select"
          aria-label="Change status"
          value={task.status}
          onChange={(e) => onMove(task, e.target.value as TaskStatus)}
        >
          {TASK_STATUSES.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
    </article>
  );
});
