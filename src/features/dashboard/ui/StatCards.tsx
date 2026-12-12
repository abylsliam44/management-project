import { percent } from '@/shared';
import type { AnalyticsSummary } from '../model/types';

export function StatCards({ totals }: { totals: AnalyticsSummary['totals'] }) {
  const items = [
    { label: 'Projects', value: totals.projects, hint: 'active' },
    { label: 'Tasks', value: totals.tasks, hint: 'total' },
    { label: 'Completed', value: totals.completed, hint: `${percent(totals.completed, totals.tasks)}% completion` },
    { label: 'Overdue', value: totals.overdue, hint: 'need attention', danger: totals.overdue > 0 },
  ];
  return (
    <div className="stats">
      {items.map((i) => (
        <div key={i.label} className="stat">
          <span className="stat__label">{i.label}</span>
          <span className={i.danger ? 'stat__value text-danger' : 'stat__value'}>{i.value}</span>
          <span className="stat__hint">{i.hint}</span>
        </div>
      ))}
    </div>
  );
}
