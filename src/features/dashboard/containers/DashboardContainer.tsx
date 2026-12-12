import { AsyncView, Button, PageHeader, formatRelative } from '@/shared';
import { useDashboard } from '../hooks/useDashboard';
import { DashboardView } from '../ui/DashboardView';

export function DashboardContainer({ greeting }: { greeting?: string }) {
  const { summary, status, error, lastUpdated, refresh } = useDashboard();
  return (
    <>
      <PageHeader
        title={greeting ?? 'Dashboard'}
        subtitle={lastUpdated ? `Analytics updated ${formatRelative(lastUpdated)}` : 'Workspace analytics'}
        actions={
          <Button variant="secondary" onClick={refresh} loading={status === 'loading'}>
            Refresh
          </Button>
        }
      />
      <AsyncView status={status} error={error} onRetry={refresh} hasData={!!summary} loadingLabel="Crunching analytics…">
        {summary && <DashboardView summary={summary} />}
      </AsyncView>
    </>
  );
}
