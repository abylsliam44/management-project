import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AsyncView, Button, Modal, PageHeader, useDocumentTitle } from '@/shared';
import { useProjectBoard } from '../hooks/useProjectBoard';
import { TaskBoard } from '../ui/TaskBoard';
import { TaskFiltersBar } from '../ui/TaskFiltersBar';
import { TaskForm } from '../ui/TaskForm';

export function ProjectBoardContainer({ projectId }: { projectId: string }) {
  const b = useProjectBoard(projectId);
  const [open, setOpen] = useState(false);
  useDocumentTitle(b.project?.name ?? 'Project');

  return (
    <>
      <Link to="/projects" className="back-link">← All projects</Link>
      <PageHeader
        title={b.project?.name ?? 'Project'}
        subtitle={b.project?.description}
        actions={<Button onClick={() => setOpen(true)}>+ Add task</Button>}
      />
      {b.mutation.status === 'failed' && !open && (
        <div className="inline-alert" role="alert">
          {b.mutation.error} <button className="link" onClick={b.dismissError}>Dismiss</button>
        </div>
      )}
      <TaskFiltersBar filters={b.filters} total={b.board.total} onSearch={b.setSearch} onPriority={b.setPriority} />
      <AsyncView status={b.tasksState.status} error={b.tasksState.error} onRetry={b.reload} hasData={b.tasksState.status === 'succeeded' || b.board.total > 0} loadingLabel="Loading tasks…">
        <TaskBoard columns={b.board.columns} onMove={b.moveTask} onDelete={b.removeTask} />
      </AsyncView>
      <Modal open={open} title="New task" onClose={() => setOpen(false)}>
        <TaskForm
          loading={b.mutation.status === 'loading'}
          error={b.mutation.error}
          onCancel={() => setOpen(false)}
          onSubmit={(d) => b.addTask(d).then(() => setOpen(false), () => undefined)}
        />
      </Modal>
    </>
  );
}
