import { ArrowRight, Bot, Briefcase, FolderGit2, Map, Target, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ReadinessBreakdown } from '@shared/engine/readiness';
import type { RoadmapTaskContext } from '@shared/engine/roadmap';
import type { RankedOpportunity } from '@shared/types';
import type { Project, ReadinessSnapshot, Roadmap } from '@shared/types';
import { Badge, ProgressBar, Stat } from '@/components/ui/surface';
import { buttonStyles } from '@/lib/button-styles';
import { daysUntil, formatDate } from '@/lib/utils';
import { ReadinessTrendChart } from './charts';

/** Four headline metrics, each computed by the engine rather than hard-coded. */
export function StatsRow({
  readiness,
  percent,
  task,
  openCount,
  closedPercent,
  applications,
}: {
  readiness: ReadinessBreakdown;
  percent: number;
  task: RoadmapTaskContext | null;
  openCount: number;
  closedPercent: number;
  applications: number;
}): React.JSX.Element {
  return (
    <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat label="Readiness" value={readiness.total} hint={readiness.label} icon={TrendingUp} />
      <Stat
        label="Roadmap"
        value={`${percent}%`}
        hint={task ? `Next: ${task.task.title.slice(0, 32)}…` : 'No plan yet'}
        icon={Map}
        tone="violet"
      />
      <Stat
        label="Open gaps"
        value={openCount}
        hint={`${closedPercent}% skill coverage`}
        icon={Target}
        tone="amber"
      />
      <Stat
        label="Applications"
        value={applications}
        hint="In your tracker"
        icon={Briefcase}
        tone="green"
      />
    </div>
  );
}

function MilestoneBar({
  title,
  done,
  total,
}: {
  title: string;
  done: number;
  total: number;
}): React.JSX.Element {
  return (
    <li className="rounded-xl border border-navy-100 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-xs font-medium text-navy-900">{title}</p>
        <span className="text-[0.65rem] tabular-nums text-navy-500">
          {done}/{total}
        </span>
      </div>
      <div className="mt-1.5 h-1 rounded-full bg-navy-100">
        <div
          className="h-full rounded-full bg-violet-500"
          style={{ width: `${(done / Math.max(1, total)) * 100}%` }}
        />
      </div>
    </li>
  );
}

/** Roadmap progress with the upcoming task and the first four milestones. */
export function RoadmapProgressCard({
  roadmap,
  task,
  percent,
}: {
  roadmap: Roadmap | null;
  task: RoadmapTaskContext | null;
  percent: number;
}): React.JSX.Element {
  return (
    <section className="card" aria-labelledby="roadmap-title">
      <div className="flex items-center justify-between">
        <h2 id="roadmap-title" className="section-title">
          Roadmap progress
        </h2>
        <Link to="/roadmap" className="link text-xs">
          Open roadmap
        </Link>
      </div>
      <ProgressBar className="mt-3" value={percent} label="24-week roadmap" tone="violet" />
      {task ? (
        <div className="mt-4 rounded-xl bg-navy-50 p-3">
          <p className="text-[0.65rem] font-semibold uppercase tracking-wide text-navy-500">
            Up next · week {task.task.week}
          </p>
          <p className="mt-0.5 text-sm font-medium text-navy-900">{task.task.title}</p>
          <p className="text-xs text-navy-600">{task.milestone.title}</p>
        </div>
      ) : (
        <p className="mt-3 text-sm text-navy-600">
          {roadmap ? 'Every task is complete. Regenerate or raise the bar.' : 'No roadmap yet.'}
        </p>
      )}
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {roadmap?.milestones.slice(0, 4).map((milestone) => (
          <MilestoneBar
            key={milestone.id}
            title={milestone.title}
            done={milestone.tasks.filter((item) => item.done).length}
            total={milestone.tasks.length}
          />
        ))}
      </ul>
    </section>
  );
}

/** Compact showcase of the three most recent projects. */
export function ProjectsCard({ projects }: { projects: readonly Project[] }): React.JSX.Element {
  return (
    <section className="card" aria-labelledby="projects-title">
      <div className="flex items-center justify-between">
        <h2 id="projects-title" className="section-title">
          Projects
        </h2>
        <Link to="/build" className="link text-xs">
          Manage
        </Link>
      </div>
      {projects.length === 0 ? (
        <p className="mt-3 text-sm text-navy-600">
          No projects yet. Build & Showcase suggests ideas matched to your gaps.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {projects.slice(0, 3).map((project) => (
            <li key={project.id} className="flex items-start gap-2">
              <FolderGit2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-navy-900">{project.title}</p>
                <p className="text-xs capitalize text-navy-500">{project.status}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Top ranked opportunities with match scores and deadlines. */
export function RankedOpportunitiesCard({
  ranked,
}: {
  ranked: readonly RankedOpportunity[];
}): React.JSX.Element {
  return (
    <section className="card" aria-labelledby="opps-title">
      <div className="flex items-center justify-between">
        <h2 id="opps-title" className="section-title">
          Opportunities
        </h2>
        <Badge tone="amber">Demo data</Badge>
      </div>
      {ranked.length === 0 ? (
        <p className="mt-3 text-sm text-navy-600">Choose a goal to see ranked opportunities.</p>
      ) : (
        <ul className="mt-3 space-y-2.5">
          {ranked.map((opportunity) => (
            <li key={opportunity.id} className="text-sm">
              <Link
                to="/opportunities"
                className="font-medium text-navy-900 hover:text-electric-700"
              >
                {opportunity.title}
              </Link>
              <p className="text-xs text-navy-500">
                {opportunity.matchScore}% match ·{' '}
                {daysUntil(opportunity.deadline) > 0
                  ? `${daysUntil(opportunity.deadline)} days left`
                  : 'deadline passed'}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Readiness trend with a plain-language delta since the first snapshot. */
export function ImpactCard({
  history,
  change,
  label,
}: {
  history: readonly ReadinessSnapshot[];
  change: number;
  label: string;
}): React.JSX.Element {
  const caption =
    history.length > 1
      ? `${change >= 0 ? '+' : ''}${change} points since ${formatDate(history[0]?.at ?? null)}`
      : 'Your trend appears after your first action.';
  return (
    <section className="card" aria-labelledby="impact-title">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="impact-title" className="section-title">
            Impact view
          </h2>
          <p className="mt-0.5 text-xs text-navy-500">{caption}</p>
        </div>
        <Badge tone={change >= 0 ? 'green' : 'amber'}>{label}</Badge>
      </div>
      <div className="mt-3">
        <ReadinessTrendChart history={history} />
      </div>
    </section>
  );
}

/** Violet gradient call-to-action for the agent. */
export function AgentCta(): React.JSX.Element {
  return (
    <section className="rounded-2xl bg-gradient-to-br from-violet-600 to-electric-700 p-5 text-white shadow-card">
      <Bot className="h-6 w-6 text-white/80" aria-hidden="true" />
      <h2 className="mt-2 text-lg font-semibold text-white">AI Career Agent</h2>
      <p className="mt-1 text-sm text-white/85">
        Ask why your readiness changed, or what to do this week.
      </p>
      <Link to="/agent" className={buttonStyles('white', 'sm', 'mt-3')}>
        Start a conversation <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </section>
  );
}
