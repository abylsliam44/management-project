import type { TaskFilters } from '../model/types';

interface Props {
  filters: TaskFilters;
  total: number;
  onSearch: (v: string) => void;
  onPriority: (v: TaskFilters['priority']) => void;
}

export function TaskFiltersBar({ filters, total, onSearch, onPriority }: Props) {
  return (
    <div className="filters">
      <input className="input" type="search" placeholder="Search tasks…" value={filters.search} onChange={(e) => onSearch(e.target.value)} aria-label="Search tasks" />
      <select className="input" value={filters.priority} onChange={(e) => onPriority(e.target.value as TaskFilters['priority'])} aria-label="Filter by priority">
        <option value="all">All priorities</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>
      <span className="muted small">{total} tasks shown</span>
    </div>
  );
}
