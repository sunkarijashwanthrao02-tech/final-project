import { resourcesFor, type LearningResource } from '../data/resources';
import { skillName } from '../data/skills';
import type { SkillGap } from './gaps';

export interface LearningStep {
  readonly order: number;
  readonly skillId: string;
  readonly name: string;
  readonly current: number;
  readonly target: number;
  readonly estimatedHours: number;
  readonly rationale: string;
  readonly resources: readonly LearningResource[];
}

const HOURS_PER_LEVEL = 8;

/**
 * Orders learning around the highest-leverage gaps first. The estimate is a
 * planning heuristic (roughly one focused week per skill level), not a promise.
 */
export function buildLearningPlan(gaps: readonly SkillGap[]): LearningStep[] {
  return gaps
    .filter((gap) => gap.gap > 0)
    .map((gap, index) => ({
      order: index + 1,
      skillId: gap.skillId,
      name: gap.name,
      current: gap.current,
      target: gap.target,
      estimatedHours: gap.gap * HOURS_PER_LEVEL,
      rationale: rationaleFor(gap),
      resources: resourcesFor(gap.skillId),
    }));
}

function rationaleFor(gap: SkillGap): string {
  if (gap.priority === 'critical') {
    return `A critical gap: ${gap.name} is ${gap.gap} level${gap.gap === 1 ? '' : 's'} below the target and weighs heavily in your goal.`;
  }
  if (gap.priority === 'high') {
    return `High impact: closing ${gap.gap} level${gap.gap === 1 ? '' : 's'} here will move readiness quickly.`;
  }
  return `Steady progress: ${gap.name} matters for your goal, but it can follow the higher-priority gaps.`;
}

/** Total estimated hours across all open gaps. */
export function totalLearningHours(plan: readonly LearningStep[]): number {
  return plan.reduce((sum, step) => sum + step.estimatedHours, 0);
}

/** Converts total hours into a friendly week estimate for a given weekly budget. */
export function estimateWeeks(plan: readonly LearningStep[], weeklyHours: number): number {
  if (weeklyHours <= 0) {
    return 0;
  }
  return Math.ceil(totalLearningHours(plan) / weeklyHours);
}

/** The first three skill names, used in compact summaries. */
export function topSkillNames(gaps: readonly SkillGap[], limit: number): string[] {
  return gaps
    .filter((gap) => gap.gap > 0)
    .slice(0, limit)
    .map((gap) => skillName(gap.skillId));
}
