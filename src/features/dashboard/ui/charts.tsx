import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatDate } from '@/shared';
import type { AnalyticsSummary } from '../model/types';

const STATUS_META: Record<string, { label: string; color: string }> = {
  todo: { label: 'To do', color: 'var(--c-todo)' },
  in_progress: { label: 'In progress', color: 'var(--c-progress)' },
  review: { label: 'Review', color: 'var(--c-review)' },
  done: { label: 'Done', color: 'var(--c-done)' },
};
const axis = { stroke: 'var(--text-muted)', fontSize: 12, tickLine: false, axisLine: false } as const;
const tooltipStyle = { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' };

export function ActivityChart({ data }: { data: AnalyticsSummary['activity'] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="gCreated" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--c-progress)" stopOpacity={0.35} />
            <stop offset="100%" stopColor="var(--c-progress)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="gDone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--c-done)" stopOpacity={0.35} />
            <stop offset="100%" stopColor="var(--c-done)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--border)" vertical={false} />
        <XAxis dataKey="date" {...axis} tickFormatter={(d) => formatDate(d, { day: '2-digit', month: 'short' })} />
        <YAxis {...axis} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} labelFormatter={(d) => formatDate(String(d))} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        <Area type="monotone" dataKey="created" name="Created" stroke="var(--c-progress)" fill="url(#gCreated)" strokeWidth={2} />
        <Area type="monotone" dataKey="completed" name="Completed" stroke="var(--c-done)" fill="url(#gDone)" strokeWidth={2} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function StatusChart({ data }: { data: AnalyticsSummary['byStatus'] }) {
  const rows = data.map((d) => ({ ...d, name: STATUS_META[d.status].label }));
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={rows} dataKey="count" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={2} stroke="var(--surface)">
          {rows.map((r) => (
            <Cell key={r.status} fill={STATUS_META[r.status].color} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function ProjectProgressChart({ data }: { data: AnalyticsSummary['projectProgress'] }) {
  return (
    <ResponsiveContainer width="100%" height={Math.max(160, data.length * 44)}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid stroke="var(--border)" horizontal={false} />
        <XAxis type="number" domain={[0, 100]} {...axis} tickFormatter={(v) => `${v}%`} />
        <YAxis type="category" dataKey="name" width={160} {...axis} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}%`, 'Progress']} cursor={{ fill: 'var(--hover)' }} />
        <Bar dataKey="progress" radius={[0, 6, 6, 0]} barSize={18}>
          {data.map((d) => (
            <Cell key={d.projectId} fill={d.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
