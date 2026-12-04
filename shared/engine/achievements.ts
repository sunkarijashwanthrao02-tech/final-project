import type { Achievement, CareerState, ReadinessSnapshot } from '../types';
import { evidenceBonus, completedTaskCounts } from './evidence';
import { roadmapPercent } from './roadmap';

const QUARTER_PROGRESS = 25;
const HALF_PROGRESS = 50;
const JOB_READY_SCORE = 70;

export interface AchievementDefinition {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly icon: Achievement['icon'];
  readonly earned: (state: CareerState, score: number) => boolean;
}

const anySkillAtLeast = (state: CareerState, level: number): boolean => {
  const counts = completedTaskCounts(state.roadmap);
  return state.profile.skills.some(
    (skill) => skill.level + evidenceBonus(counts.get(skill.id) ?? 0) >= level,
  );
};

const hasAssistantReply = (state: CareerState): boolean =>
  state.chat.some((message) => message.role === 'assistant');

export const ACHIEVEMENTS: readonly AchievementDefinition[] = [
  {
    id: 'first-step',
    title: 'First Step',
    description: 'Completed onboarding and named a goal.',
    icon: 'flag',
    earned: (state) => Boolean(state.profile.goalCareerId),
  },
  {
    id: 'plan-maker',
    title: 'Plan Maker',
    description: 'Generated a 24-week roadmap.',
    icon: 'compass',
    earned: (state) => Boolean(state.roadmap),
  },
  {
    id: 'task-starter',
    title: 'Momentum',
    description: 'Completed your first roadmap task.',
    icon: 'sparkles',
    earned: (state) => roadmapPercent(state.roadmap) > 0,
  },
  {
    id: 'quarter-way',
    title: 'Quarter Way',
    description: 'Completed 25% of the roadmap.',
    icon: 'target',
    earned: (state) => roadmapPercent(state.roadmap) >= QUARTER_PROGRESS,
  },
  {
    id: 'half-way',
    title: 'Half Way',
    description: 'Completed 50% of the roadmap.',
    icon: 'rocket',
    earned: (state) => roadmapPercent(state.roadmap) >= HALF_PROGRESS,
  },
  {
    id: 'skill-builder',
    title: 'Skill Builder',
    description: 'Reached working knowledge (level 3) in a skill.',
    icon: 'sparkles',
    earned: (state) => anySkillAtLeast(state, 3),
  },
  {
    id: 'first-project',
    title: 'Builder',
    description: 'Added your first project.',
    icon: 'flag',
    earned: (state) => state.projects.length > 0,
  },
  {
    id: 'shipper',
    title: 'Shipper',
    description: 'Marked a project as shipped.',
    icon: 'rocket',
    earned: (state) => state.projects.some((project) => project.status === 'shipped'),
  },
  {
    id: 'calibrated',
    title: 'Calibrated',
    description: 'Completed a Skill Assessment Lab check.',
    icon: 'target',
    earned: (state) => state.assessments.length > 0,
  },
  {
    id: 'applicant',
    title: 'In the Arena',
    description: 'Saved your first opportunity to the tracker.',
    icon: 'trophy',
    earned: (state) => state.applications.length > 0,
  },
  {
    id: 'interviewer',
    title: 'Interview Ready',
    description: 'Completed a mock interview.',
    icon: 'trophy',
    earned: (state) => state.interviews.length > 0,
  },
  {
    id: 'agent-user',
    title: 'Connected',
    description: 'Asked the AI Career Agent for guidance.',
    icon: 'compass',
    earned: hasAssistantReply,
  },
  {
    id: 'job-ready',
    title: 'Job Ready Track',
    description: 'Reached a readiness score of 70.',
    icon: 'rocket',
    earned: (_state, score) => score >= JOB_READY_SCORE,
  },
];

/** Builds the persisted achievement list, preserving the date each was first earned. */
export function evaluateAchievements(
  state: CareerState,
  score: number,
  now: string,
): Achievement[] {
  const existing = new Map(state.achievements.map((achievement) => [achievement.id, achievement]));
  return ACHIEVEMENTS.filter((definition) => definition.earned(state, score)).map((definition) => {
    const previous = existing.get(definition.id);
    return {
      id: definition.id,
      title: definition.title,
      description: definition.description,
      icon: definition.icon,
      earnedAt: previous?.earnedAt ?? now,
    };
  });
}

/** Ids earned by the latest evaluation but not previously stored. */
export function newAchievementIds(
  previous: readonly Achievement[],
  next: readonly Achievement[],
): string[] {
  const known = new Set(previous.map((achievement) => achievement.id));
  return next
    .filter((achievement) => !known.has(achievement.id))
    .map((achievement) => achievement.id);
}

/** Returns the latest snapshot, or null when history is empty. */
export function latestSnapshot(history: readonly ReadinessSnapshot[]): ReadinessSnapshot | null {
  return history.length === 0 ? null : (history[history.length - 1] ?? null);
}
