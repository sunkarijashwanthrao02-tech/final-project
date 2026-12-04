import type { CareerPath } from '../data/careers';
import { skillName } from '../data/skills';
import type { Profile, SkillLevel } from '../types';
import { MAX_SKILL_LEVEL, PRIORITY_THRESHOLDS } from './constants';

export type GapPriority = 'critical' | 'high' | 'medium' | 'low';

export interface SkillGap {
  readonly skillId: string;
  readonly name: string;
  readonly current: number;
  readonly target: number;
  readonly gap: number;
  readonly weight: number;
  readonly priority: GapPriority;
}

export interface GapSummary {
  readonly totalTarget: number;
  readonly currentPoints: number;
  readonly closedPercent: number;
  readonly openCount: number;
  readonly metCount: number;
}

/** Priority label for a weighted gap, shared by UI and tests. */
export function priorityFor(gap: number, weight: number): GapPriority {
  const score = gap * weight;
  if (score >= PRIORITY_THRESHOLDS.critical) {
    return 'critical';
  }
  if (score >= PRIORITY_THRESHOLDS.high) {
    return 'high';
  }
  if (score >= PRIORITY_THRESHOLDS.medium) {
    return 'medium';
  }
  return 'low';
}

/** Reads the learner's level for a skill, defaulting to 0 when it is not listed. */
export function levelFor(profile: Pick<Profile, 'skills'>, skillId: string): SkillLevel {
  return profile.skills.find((skill) => skill.id === skillId)?.level ?? 0;
}

/**
 * Computes the gap between the learner's current skill levels and the target
 * levels required by the selected career. Results are sorted by priority so the
 * first entries are the highest-leverage things to learn next.
 */
export function computeSkillGaps(profile: Profile, career: CareerPath | undefined): SkillGap[] {
  if (!career) {
    return [];
  }
  return career.requiredSkills
    .map((requirement) => {
      const current = levelFor(profile, requirement.skillId);
      const gap = Math.max(0, requirement.target - current);
      return {
        skillId: requirement.skillId,
        name: skillName(requirement.skillId),
        current,
        target: requirement.target,
        gap,
        weight: requirement.weight,
        priority: priorityFor(gap, requirement.weight),
      };
    })
    .sort((a, b) => b.gap * b.weight - a.gap * a.weight);
}

/** Aggregate progress across all required skills, used by the dashboard. */
export function summarizeGaps(gaps: readonly SkillGap[]): GapSummary {
  const totalTarget = gaps.reduce((sum, gap) => sum + gap.target, 0);
  const currentPoints = gaps.reduce((sum, gap) => sum + Math.min(gap.current, gap.target), 0);
  const openCount = gaps.filter((gap) => gap.gap > 0).length;
  const closedPercent = totalTarget === 0 ? 100 : Math.round((currentPoints / totalTarget) * 100);
  return {
    totalTarget,
    currentPoints,
    closedPercent,
    openCount,
    metCount: gaps.length - openCount,
  };
}

/** Normalised 0-100 skill readiness weighted by how much each skill matters. */
export function skillReadiness(gaps: readonly SkillGap[]): number {
  if (gaps.length === 0) {
    return 0;
  }
  const weighted = gaps.reduce((sum, gap) => sum + gap.weight, 0);
  const earned = gaps.reduce(
    (sum, gap) => sum + gap.weight * (Math.min(gap.current, gap.target) / gap.target),
    0,
  );
  return Math.round((earned / weighted) * 100);
}

/** Clamps a numeric level to the engine's valid range. */
export function clampLevel(value: number): SkillLevel {
  const rounded = Math.round(value);
  if (rounded <= 0) {
    return 0;
  }
  if (rounded >= MAX_SKILL_LEVEL) {
    return MAX_SKILL_LEVEL;
  }
  return rounded as SkillLevel;
}
