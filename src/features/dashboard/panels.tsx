import { Award, CheckCircle2, Circle, Compass, Lock, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { JOURNEY_MODULES, MODULES, type ModuleKey } from '@shared/engine/modules';
import type { DailyMission } from '@shared/engine/missions';
import { missionProgress } from '@shared/engine/missions';
import type { Achievement, CareerState } from '@shared/types';
import { ProgressBar } from '@/components/ui/surface';
import { cn } from '@/lib/utils';

export function MissionsCard({
  missions,
}: {
  missions: readonly DailyMission[];
}): React.JSX.Element {
  const progress = missionProgress(missions);
  return (
    <section className="card" aria-labelledby="missions-title">
      <div className="flex items-center justify-between">
        <h2 id="missions-title" className="section-title">
          Daily missions
        </h2>
        <span className="text-xs font-medium tabular-nums text-navy-500">
          {progress.done}/{progress.total}
        </span>
      </div>
      <ProgressBar
        className="mt-3"
        value={(progress.done / progress.total) * 100}
        label="Today's missions"
        showValue={false}
        tone="green"
      />
      <ul className="mt-4 space-y-2.5">
        {missions.map((mission) => (
          <li key={mission.id}>
            <Link
              to={mission.href}
              className={cn(
                'flex items-start gap-2.5 rounded-xl p-2.5 transition-colors hover:bg-navy-50',
                mission.done && 'opacity-70',
              )}
            >
              {mission.done ? (
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
              ) : (
                <Circle className="mt-0.5 h-4 w-4 shrink-0 text-navy-300" aria-hidden="true" />
              )}
              <span>
                <span
                  className={cn(
                    'block text-sm font-medium text-navy-900',
                    mission.done && 'line-through',
                  )}
                >
                  {mission.title}
                </span>
                <span className="block text-xs text-navy-500">{mission.detail}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AchievementsCard({
  achievements,
}: {
  achievements: readonly Achievement[];
}): React.JSX.Element {
  return (
    <section className="card" aria-labelledby="achievements-title">
      <div className="flex items-center justify-between">
        <h2 id="achievements-title" className="section-title">
          Achievements
        </h2>
        <span className="text-xs font-medium tabular-nums text-navy-500">
          {achievements.length} earned
        </span>
      </div>
      {achievements.length === 0 ? (
        <p className="mt-3 text-sm text-navy-600">
          Complete a roadmap task to earn your first badge.
        </p>
      ) : (
        <ul className="mt-3 flex flex-wrap gap-2">
          {achievements.slice(-6).map((achievement) => (
            <li
              key={achievement.id}
              className="flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900 ring-1 ring-inset ring-amber-200"
              title={achievement.description}
            >
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              {achievement.title}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 flex items-center gap-1.5 text-xs text-navy-500">
        <Lock className="h-3 w-3" aria-hidden="true" /> Locked badges unlock from real progress, not
        clicks.
      </p>
    </section>
  );
}

type ModuleCheck = (state: CareerState, gapCount: number) => boolean;

const MODULE_CHECKS: Readonly<Record<ModuleKey, ModuleCheck>> = {
  discover: (state) => Boolean(state.profile.goalCareerId),
  roadmap: (state) => Boolean(state.roadmap),
  learn: (state, gapCount) => gapCount > 0 || state.assessments.length > 0,
  build: (state) => state.projects.length > 0,
  opportunities: (state) => state.applications.length > 0,
  identity: (state) => state.profile.headline.trim().length > 0,
  jobs: (state) => state.applications.length > 0 || state.interviews.length > 0,
  agent: (state) => state.chat.length > 0,
  assessment: (state) => state.assessments.length > 0,
  interview: (state) => state.interviews.length > 0,
  dashboard: () => true,
  profile: () => true,
};

const isModuleActive = (key: ModuleKey, state: CareerState, gapCount: number): boolean =>
  MODULE_CHECKS[key]?.(state, gapCount) ?? false;

/** Shows the eight blocks as a connected, live status trail. */
export function JourneyPanel({
  state,
  gapCount,
}: {
  state: CareerState;
  gapCount: number;
}): React.JSX.Element {
  return (
    <section className="card" aria-labelledby="journey-title">
      <div className="flex items-center gap-2">
        <Compass className="h-4 w-4 text-electric-600" aria-hidden="true" />
        <h2 id="journey-title" className="section-title">
          Connected journey
        </h2>
      </div>
      <p className="mt-1 text-xs text-navy-500">Every block reads from the one before it.</p>
      <ol className="mt-4 grid gap-1.5 sm:grid-cols-2">
        {JOURNEY_MODULES.map((module) => {
          const active = isModuleActive(module.key, state, gapCount);
          return (
            <li key={module.key}>
              <Link
                to={module.path}
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs hover:bg-navy-50"
              >
                <span
                  className={cn(
                    'grid h-5 w-5 shrink-0 place-items-center rounded-md text-[0.6rem] font-bold',
                    active ? 'bg-electric-600 text-white' : 'bg-navy-100 text-navy-500',
                  )}
                  aria-hidden="true"
                >
                  {module.step}
                </span>
                <span
                  className={cn(
                    'flex-1 truncate',
                    active ? 'font-medium text-navy-900' : 'text-navy-600',
                  )}
                >
                  {module.label}
                </span>
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    active ? 'bg-emerald-500' : 'bg-navy-300',
                  )}
                  aria-hidden="true"
                />
                <span className="sr-only">{active ? 'started' : 'not started'}</span>
              </Link>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-[0.7rem] text-navy-500">
        <Sparkles className="mr-1 inline h-3 w-3" aria-hidden="true" />
        {MODULES.agent.label} connects all of them with one context.
      </p>
    </section>
  );
}
