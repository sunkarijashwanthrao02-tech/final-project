import type { CareerState, ChangeEntry, Profile, ReadinessSnapshot } from '../types';
import { evaluateAchievements, newAchievementIds } from './achievements';
import { MAX_ACTIVITY_ENTRIES, MAX_READINESS_HISTORY } from './constants';
import { newId } from './ids';
import type { ModuleKey } from './modules';
import { computeNextBestAction } from './next-action';
import { computeReadiness, toSnapshot, type ReadinessBreakdown } from './readiness';

export type ProfilePatch = Partial<
  Pick<
    Profile,
    | 'name'
    | 'headline'
    | 'education'
    | 'institution'
    | 'year'
    | 'interests'
    | 'goalStatement'
    | 'weeklyHours'
    | 'skills'
    | 'onboardingComplete'
    | 'tourComplete'
  >
>;

/** Human-facing label and module for a state transition. */
export interface Transition {
  readonly title: string;
  readonly module: ModuleKey;
}

/** Builds one entry for the "What changed" notice. */
export function changeEntry(
  module: ModuleKey,
  message: string,
  kind: ChangeEntry['kind'],
): ChangeEntry {
  return { id: newId('change'), module, message, kind };
}

function readinessMessage(after: ReadinessBreakdown, delta: number): string {
  if (delta === 0) {
    return `Readiness holds at ${after.total} (${after.label})`;
  }
  return `Readiness ${delta > 0 ? '+' : ''}${delta} → ${after.total} (${after.label})`;
}

interface EntryContext {
  readonly entries: readonly ChangeEntry[];
  readonly achievements: CareerState['achievements'];
  readonly earned: readonly string[];
  readonly nextTitle: string;
  readonly readiness: ReadinessBreakdown;
  readonly delta: number;
}

function collectEntries({
  entries,
  achievements,
  earned,
  nextTitle,
  readiness,
  delta,
}: EntryContext): ChangeEntry[] {
  const unlocked = achievements
    .filter((achievement) => earned.includes(achievement.id))
    .map((achievement) =>
      changeEntry('dashboard', `Achievement unlocked: ${achievement.title}`, 'info'),
    );
  return [
    ...entries,
    ...unlocked,
    changeEntry('dashboard', readinessMessage(readiness, delta), 'readiness'),
    changeEntry('agent', `Next best action refreshed: ${nextTitle}`, 'info'),
    changeEntry('dashboard', 'Dashboard and connected modules updated', 'info'),
  ];
}

function nextHistory(
  history: readonly ReadinessSnapshot[],
  after: ReadinessBreakdown,
  at: string,
): readonly ReadinessSnapshot[] {
  const lastScore = history[history.length - 1]?.score;
  if (lastScore === after.total) {
    return history;
  }
  return [...history, toSnapshot(after, newId('readiness'), at)].slice(-MAX_READINESS_HISTORY);
}

/** Prepends this action's entries to the activity feed, capped for display. */
function nextActivities(
  entries: readonly ChangeEntry[],
  draft: CareerState,
  module: ModuleKey,
  at: string,
): CareerState['activities'] {
  const added = entries.map((item) => ({ id: item.id, at, module, message: item.message }));
  return [...added, ...draft.activities].slice(0, MAX_ACTIVITY_ENTRIES);
}

/**
 * Finalises any transition: recomputes readiness, records a trend snapshot,
 * refreshes achievements and the Next Best Action, and builds the change notice.
 */
export function applyAction(
  previous: CareerState,
  draft: CareerState,
  transition: Transition,
  entries: readonly ChangeEntry[],
  now: Date,
): CareerState {
  const at = now.toISOString();
  const before = computeReadiness(previous, now);
  const after = computeReadiness(draft, now);
  const achievements = evaluateAchievements(draft, after.total, at);
  const earned = newAchievementIds(previous.achievements, achievements);
  const next = computeNextBestAction({ ...draft, achievements });
  return {
    ...draft,
    achievements,
    readinessHistory: nextHistory(draft.readinessHistory, after, at),
    activities: nextActivities(entries, draft, transition.module, at),
    lastChange: {
      at,
      title: transition.title,
      entries: collectEntries({
        entries,
        achievements,
        earned,
        nextTitle: next.title,
        readiness: after,
        delta: after.total - before.total,
      }),
    },
    lastActiveAt: at,
  };
}
