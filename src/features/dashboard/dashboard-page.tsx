import { ArrowRight, Bot } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCareer } from '@shared/data/careers';
import { OPPORTUNITIES } from '@shared/data/opportunities';
import { dailyMissions } from '@shared/engine/missions';
import { effectiveProfile } from '@shared/engine/evidence';
import { computeSkillGaps, summarizeGaps } from '@shared/engine/gaps';
import { computeNextBestAction } from '@shared/engine/next-action';
import { rankOpportunities } from '@shared/engine/ranking';
import { computeReadiness } from '@shared/engine/readiness';
import { nextTask, roadmapPercent } from '@shared/engine/roadmap';
import { Badge } from '@/components/ui/surface';
import { PageHeader } from '@/components/ui/page';
import { buttonStyles } from '@/lib/button-styles';
import { useCareerState } from '@/store/career-context';
import { SkillGapChart } from './charts';
import { AchievementsCard, JourneyPanel, MissionsCard } from './panels';
import { ReadinessCard } from './readiness-card';
import {
  AgentCta,
  ImpactCard,
  ProjectsCard,
  RankedOpportunitiesCard,
  RoadmapProgressCard,
  StatsRow,
} from './dashboard-sections';

const greeting = (hour: number): string =>
  hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

const GOAL_HINT = 'Start with Discover to choose a direction; every other module will follow.';

/** Readiness dashboard: breakdown, missions, achievements and activity. */
export default function DashboardPage(): React.JSX.Element {
  const state = useCareerState();
  const profile = effectiveProfile(state.profile, state.roadmap);
  const career = getCareer(profile.goalCareerId);
  const readiness = computeReadiness(state);
  const gaps = computeSkillGaps(profile, career);
  const summary = summarizeGaps(gaps);
  const nextAction = computeNextBestAction(state);
  const missions = dailyMissions(state);
  const task = nextTask(state.roadmap);
  const percent = roadmapPercent(state.roadmap);
  const ranked = rankOpportunities(OPPORTUNITIES, profile, gaps).slice(0, 3);
  const firstName = state.profile.name.split(' ')[0] ?? state.profile.name;
  const first = state.readinessHistory[0]?.score ?? readiness.total;
  const change = readiness.total - first;
  const description = career
    ? `Your goal is ${career.title}. ${summary.openCount} open skill gaps, ${percent}% of the roadmap complete.`
    : GOAL_HINT;

  return (
    <div>
      <PageHeader
        eyebrow={new Date().toLocaleDateString('en-GB', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
        })}
        title={`${greeting(new Date().getHours())}, ${firstName}`}
        description={description}
        actions={
          <>
            {state.profile.tourComplete ? null : <Badge tone="violet">Tour available</Badge>}
            <Link to="/agent" className={buttonStyles('primary', 'sm')}>
              <Bot className="h-4 w-4" aria-hidden="true" /> Ask the agent
            </Link>
          </>
        }
      />

      <StatsRow
        readiness={readiness}
        percent={percent}
        task={task}
        openCount={summary.openCount}
        closedPercent={summary.closedPercent}
        applications={state.applications.length}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="space-y-6">
          <ReadinessCard readiness={readiness} nextAction={nextAction} />

          <section className="card" aria-labelledby="gaps-title">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 id="gaps-title" className="section-title">
                  Skill gaps for {career?.title ?? 'your goal'}
                </h2>
                <p className="mt-0.5 text-xs text-navy-500">
                  Top six gaps, weighted by how much they matter for the role.
                </p>
              </div>
              <Link to="/learn" className="link text-xs">
                Learning plan <ArrowRight className="inline h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-4">
              <SkillGapChart gaps={gaps} />
            </div>
          </section>

          <RoadmapProgressCard roadmap={state.roadmap} task={task} percent={percent} />

          <div className="grid gap-6 md:grid-cols-2">
            <ProjectsCard projects={state.projects} />
            <RankedOpportunitiesCard ranked={ranked} />
          </div>

          <ImpactCard history={state.readinessHistory} change={change} label={readiness.label} />
        </div>

        <aside className="space-y-6">
          <MissionsCard missions={missions} />
          <AchievementsCard achievements={state.achievements} />
          <JourneyPanel state={state} gapCount={summary.openCount} />
          <AgentCta />
        </aside>
      </div>
      <p className="mt-6 text-xs text-navy-500">
        Demo mode: sample opportunities and seeded progress are labelled. All scores are computed by
        the Career Intelligence Engine from your saved state.
      </p>
    </div>
  );
}
