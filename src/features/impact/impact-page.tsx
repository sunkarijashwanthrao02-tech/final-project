import { Briefcase, FolderGit2, Sparkles, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCareerState } from '@/store/career-context';
import { PageHeader } from '@/components/ui/page';
import { EmptyState, Stat } from '@/components/ui/surface';
import { buttonStyles } from '@/lib/button-styles';
import { formatDate } from '@/lib/utils';
import { ReadinessTrendChart } from '@/features/dashboard/charts';

/** Counts shipped projects and applications that reached an interview or offer. */
function summarise(state: ReturnType<typeof useCareerState>): {
  shipped: number;
  interviews: number;
  evidenceSkills: number;
} {
  const shipped = state.projects.filter((project) => project.status === 'shipped').length;
  const interviews = state.applications.filter(
    (application) => application.stage === 'interviewing' || application.stage === 'offer',
  ).length;
  const evidenceSkills = state.profile.skills.filter(
    (skill) => skill.source === 'project' || skill.source === 'verified',
  ).length;
  return { shipped, interviews, evidenceSkills };
}

function Timeline({ state }: { state: ReturnType<typeof useCareerState> }): React.JSX.Element {
  const items = state.activities.slice(0, 12);
  if (items.length === 0) {
    return (
      <EmptyState
        icon={Sparkles}
        title="No progress recorded yet"
        description="Complete a roadmap task or save an opportunity and it will appear here with its timestamp."
        action={
          <Link to="/roadmap" className={buttonStyles('secondary', 'sm')}>
            Open Roadmap
          </Link>
        }
      />
    );
  }
  return (
    <ol className="relative space-y-3 border-l border-navy-200 pl-4">
      {items.map((activity) => (
        <li key={activity.id} className="relative">
          <span
            className="absolute -left-[1.32rem] top-1.5 h-2 w-2 rounded-full bg-electric-600"
            aria-hidden="true"
          />
          <p className="text-sm text-navy-800">{activity.message}</p>
          <p className="text-xs text-navy-500">
            {activity.module} · {formatDate(activity.at)}
          </p>
        </li>
      ))}
    </ol>
  );
}

/** Progress over time: readiness trend, evidence gained, projects and applications. */
export default function ImpactPage(): React.JSX.Element {
  const state = useCareerState();
  const { shipped, interviews, evidenceSkills } = summarise(state);
  const first = state.readinessHistory[0]?.score ?? 0;
  const latest = state.readinessHistory.at(-1)?.score ?? 0;

  return (
    <div>
      <PageHeader
        eyebrow="Impact"
        title="Your progress over time"
        question="Am I actually moving?"
        description="Every number here comes from your saved state. Nothing is estimated or invented — if you have not done the work, the trend stays flat."
      />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          label="Readiness now"
          value={latest}
          hint={`${latest - first >= 0 ? '+' : ''}${latest - first} since first snapshot`}
          icon={TrendingUp}
        />
        <Stat
          label="Skills with evidence"
          value={evidenceSkills}
          hint="Project or assessment backed"
          icon={Sparkles}
          tone="violet"
        />
        <Stat
          label="Shipped projects"
          value={shipped}
          hint="In your showcase"
          icon={FolderGit2}
          tone="green"
        />
        <Stat
          label="Interview stage"
          value={interviews}
          hint="Applications at interview or offer"
          icon={Briefcase}
          tone="amber"
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card" aria-labelledby="impact-trend-title">
          <h2 id="impact-trend-title" className="section-title">
            Readiness trend
          </h2>
          <p className="mt-1 text-xs text-navy-500">
            {state.readinessHistory.length} snapshots · latest{' '}
            {formatDate(state.readinessHistory.at(-1)?.at)}
          </p>
          <div className="mt-4">
            <ReadinessTrendChart history={state.readinessHistory} />
          </div>
        </section>
        <section className="card" aria-labelledby="impact-timeline-title">
          <h2 id="impact-timeline-title" className="section-title">
            Recent activity
          </h2>
          <div className="mt-4">
            <Timeline state={state} />
          </div>
        </section>
      </div>
    </div>
  );
}
