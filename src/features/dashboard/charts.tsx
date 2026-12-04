import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Link } from 'react-router-dom';
import type { SkillGap } from '@shared/engine/gaps';
import type { ReadinessSnapshot } from '@shared/types';
import { EmptyState } from '@/components/ui/surface';
import { buttonStyles } from '@/lib/button-styles';
import { formatDate } from '@/lib/utils';

const CHART_COLORS = {
  electric: '#2563eb',
  track: '#e4eaf5',
  violet: '#7c3aed',
  grid: '#e4eaf5',
  text: '#4869a0',
} as const;

/** Horizontal bars comparing current level to the target for the top gaps. */
export function SkillGapChart({ gaps }: { gaps: readonly SkillGap[] }): React.JSX.Element {
  const data = gaps
    .slice(0, 6)
    .map((gap) => ({ name: gap.name, current: gap.current, target: gap.target }));
  if (data.length === 0) {
    return (
      <EmptyState
        title="No gaps to show"
        description="Choose a career goal in Discover and your skill gaps will appear here."
        action={
          <Link to="/discover" className={buttonStyles('secondary', 'sm')}>
            Open Discover
          </Link>
        }
      />
    );
  }
  return (
    <div>
      <div className="h-64 w-full" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 24, bottom: 4, left: 8 }}
            accessibilityLayer
          >
            <CartesianGrid horizontal={false} stroke={CHART_COLORS.grid} />
            <XAxis
              type="number"
              domain={[0, 5]}
              ticks={[0, 1, 2, 3, 4, 5]}
              tick={{ fill: CHART_COLORS.text, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={140}
              tick={{ fill: '#111c33', fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: '#f3f6fb' }}
              contentStyle={{ borderRadius: 12, border: '1px solid #e4eaf5', fontSize: 12 }}
              formatter={(value, name) => [
                `Level ${value}`,
                name === 'current' ? 'You are here' : 'Target',
              ]}
            />
            <Bar
              dataKey="current"
              fill={CHART_COLORS.electric}
              radius={[4, 4, 4, 4]}
              barSize={14}
              name="current"
              background={{ fill: CHART_COLORS.track, radius: 4 }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="sr-only">
        {data.map((item) => (
          <li key={item.name}>
            {item.name}: level {item.current} of {item.target}
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-navy-500">
        <span className="flex items-center gap-2">
          <span className="h-2 w-6 rounded-full bg-electric-600" aria-hidden="true" /> Your level
          <span className="ml-2 h-2 w-6 rounded-full bg-navy-100" aria-hidden="true" /> Target level
        </span>
        <Link to="/learn" className="link">
          Build a learning plan
        </Link>
      </div>
    </div>
  );
}

/** Readiness over time; renders an honest empty state until two snapshots exist. */
export function ReadinessTrendChart({
  history,
}: {
  history: readonly ReadinessSnapshot[];
}): React.JSX.Element {
  const data = history.slice(-8).map((snapshot) => ({
    date: formatDate(snapshot.at),
    score: snapshot.score,
    label: snapshot.label,
  }));
  if (data.length < 2) {
    return (
      <p className="rounded-xl bg-navy-50 p-4 text-sm text-navy-600">
        Complete an action to start your impact trend. The chart shows one point per readiness
        change.
      </p>
    );
  }
  return (
    <div>
      <div className="h-56 w-full" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 8, right: 8, bottom: 0, left: -20 }}
            accessibilityLayer
          >
            <defs>
              <linearGradient id="readinessFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_COLORS.electric} stopOpacity={0.25} />
                <stop offset="100%" stopColor={CHART_COLORS.electric} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fill: CHART_COLORS.text, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tick={{ fill: CHART_COLORS.text, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{ borderRadius: 12, border: '1px solid #e4eaf5', fontSize: 12 }}
              formatter={(value) => [`${value}/100`, 'Readiness']}
            />
            <Area
              type="monotone"
              dataKey="score"
              stroke={CHART_COLORS.violet}
              strokeWidth={2}
              fill="url(#readinessFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <ul className="sr-only">
        {data.map((item) => (
          <li key={`${item.date}-${item.score}`}>
            {item.date}: readiness {item.score}, {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
