import { useState } from 'react';
import { AsyncView, Button, Modal, PageHeader } from '@/shared';
import { useProjects } from '../hooks/useProjects';
import { ProjectForm } from '../ui/ProjectForm';
import { ProjectList } from '../ui/ProjectList';

export function ProjectsContainer() {
  const { projects, listState, mutation, reload, create } = useProjects();
  const [open, setOpen] = useState(false);

  return (
    <>
      <PageHeader
        title="Projects"
        subtitle={`${projects.length} active projects`}
        actions={<Button onClick={() => setOpen(true)}>+ New project</Button>}
      />
      <AsyncView status={listState.status} error={listState.error} onRetry={reload} hasData={projects.length > 0} loadingLabel="Loading projects…">
        <ProjectList projects={projects} />
      </AsyncView>
      <Modal open={open} title="New project" onClose={() => setOpen(false)}>
        <ProjectForm
          loading={mutation.status === 'loading'}
          error={open ? mutation.error : null}
          onCancel={() => setOpen(false)}
          onSubmit={(d) => create(d).then(() => setOpen(false), () => undefined)}
        />
      </Modal>
    </>
  );
}
