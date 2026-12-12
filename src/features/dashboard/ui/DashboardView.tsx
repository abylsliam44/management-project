import { Card } from '@/shared';
import type { AnalyticsSummary } from '../model/types';
import { ActivityChart, ProjectProgressChart, StatusChart } from './charts';
import { StatCards } from './StatCards';

/** Pure presenter: receives ready data, renders the dashboard grid. */
export function DashboardView({ summary }: { summary: AnalyticsSummary }) {
  return (
    <div className="dashboard">
      <StatCards totals={summary.totals} />
      <div className="grid grid--2-1">
        <Card title="Activity · last 14 days">
          <ActivityChart data={summary.activity} />
        </Card>
        <Card title="Tasks by status">
          <StatusChart data={summary.byStatus} />
        </Card>
      </div>
      <Card title="Project progress">
        <ProjectProgressChart data={summary.projectProgress} />
      </Card>
    </div>
  );
}
