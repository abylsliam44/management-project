import { useState } from 'react';
import { cn } from '@/shared';
import { TASK_STATUSES, type Task, type TaskStatus } from '../model/types';
import { TaskCard } from './TaskCard';

interface Props {
  columns: Record<TaskStatus, Task[]>;
  onMove: (task: Task, status: TaskStatus) => void;
  onDelete: (task: Task) => void;
}

/** Kanban board with native HTML5 drag & drop (no extra dependency). */
export function TaskBoard({ columns, onMove, onDelete }: Props) {
  const [over, setOver] = useState<TaskStatus | null>(null);
  const byId = (id: string) => Object.values(columns).flat().find((t) => t.id === id);

  return (
    <div className="board">
      {TASK_STATUSES.map((col) => (
        <section
          key={col.id}
          className={cn('board__col', over === col.id && 'board__col--over')}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(col.id);
          }}
          onDragLeave={() => setOver(null)}
          onDrop={(e) => {
            setOver(null);
            const task = byId(e.dataTransfer.getData('text/task-id'));
            if (task && task.status !== col.id) onMove(task, col.id);
          }}
        >
          <header className="board__col-header">
            <span className={`dot dot--${col.id}`} />
            {col.label}
            <span className="board__count">{columns[col.id].length}</span>
          </header>
          <div className="board__list">
            {columns[col.id].map((t) => (
              <TaskCard key={t.id} task={t} onMove={onMove} onDelete={onDelete} />
            ))}
            {!columns[col.id].length && <p className="board__empty">Drop tasks here</p>}
          </div>
        </section>
      ))}
    </div>
  );
}
