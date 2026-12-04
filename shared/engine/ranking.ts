import type { CareerPath } from '../data/careers';
import { skillName } from '../data/skills';
import type { Opportunity, Profile, RankedOpportunity } from '../types';
import { MAX_RECOMMENDATIONS, MIN_OPPORTUNITY_MATCH } from './constants';
import { levelFor, type SkillGap } from './gaps';

export interface RoleMatch {
  readonly roleId: string;
  readonly title: string;
  readonly level: string;
  readonly matchScore: number;
  readonly strengths: readonly string[];
  readonly missingSkills: readonly string[];
  readonly reasons: readonly string[];
}

const CAREER_MATCH_POINTS = 45;
const SKILL_MATCH_POINTS = 25;
const GAP_POINTS = 20;
const LEVEL_POINTS = 10;
const MAX_LEVEL_FOR_MATCH = 5;
const STRONG_ROLE_MATCH = 60;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/** A readable "why this matches" explanation for one opportunity. */
export function explainOpportunity(
  opportunity: Opportunity,
  profile: Profile,
  gaps: readonly SkillGap[],
): string[] {
  const reasons: string[] = [];
  const career = opportunity.careerIds.find((id) => id === profile.goalCareerId);
  if (career) {
    reasons.push('Directly aligned with your goal');
  }
  const strengths = opportunity.skillIds.filter((skillId) => levelFor(profile, skillId) >= 2);
  if (strengths.length > 0) {
    reasons.push(`Builds on ${strengths.slice(0, 2).map(skillName).join(' and ')}`);
  }
  const closes = opportunity.skillIds.filter((skillId) =>
    gaps.some((gap) => gap.skillId === skillId && gap.gap > 0),
  );
  if (closes.length > 0) {
    reasons.push(`Practises ${closes.slice(0, 2).map(skillName).join(' and ')} — an open gap`);
  }
  if (opportunity.level === 'beginner' && profile.year <= 2) {
    reasons.push('Beginner-friendly for early-year students');
  }
  return reasons.length > 0 ? reasons : ['A low-risk way to explore beyond your current plan'];
}

/** Scores one opportunity from 0-100 using goal, strengths, gaps and level fit. */
export function scoreOpportunity(
  opportunity: Opportunity,
  profile: Profile,
  gaps: readonly SkillGap[],
): number {
  const goalMatch = opportunity.careerIds.includes(profile.goalCareerId ?? '')
    ? CAREER_MATCH_POINTS
    : 0;
  const strengths = opportunity.skillIds.filter(
    (skillId) => levelFor(profile, skillId) >= 2,
  ).length;
  const skillMatch =
    opportunity.skillIds.length === 0
      ? 0
      : (strengths / opportunity.skillIds.length) * SKILL_MATCH_POINTS;
  const closes = opportunity.skillIds.filter((skillId) =>
    gaps.some((gap) => gap.skillId === skillId && gap.gap > 0),
  ).length;
  const gapScore =
    opportunity.skillIds.length === 0 ? 0 : (closes / opportunity.skillIds.length) * GAP_POINTS;
  const levelFit = opportunity.level === 'beginner' ? LEVEL_POINTS : LEVEL_POINTS / 2;
  return Math.round(clamp(goalMatch + skillMatch + gapScore + levelFit, 0, 100));
}

/** Ranks opportunities by relevance to the learner's goal and gaps. */
export function rankOpportunities(
  opportunities: readonly Opportunity[],
  profile: Profile,
  gaps: readonly SkillGap[],
): RankedOpportunity[] {
  return opportunities
    .map((opportunity) => ({
      ...opportunity,
      matchScore: scoreOpportunity(opportunity, profile, gaps),
      reasons: explainOpportunity(opportunity, profile, gaps),
    }))
    .filter((opportunity) => opportunity.matchScore >= MIN_OPPORTUNITY_MATCH)
    .sort((a, b) => b.matchScore - a.matchScore || a.deadline.localeCompare(b.deadline))
    .slice(0, MAX_RECOMMENDATIONS);
}

/** Scores a role template against the learner's current skill levels. */
export function scoreRole(
  role: CareerPath['roles'][number],
  profile: Profile,
): { score: number; strengths: string[]; missing: string[] } {
  const target = Math.min(3, MAX_LEVEL_FOR_MATCH);
  const strengths: string[] = [];
  const missing: string[] = [];
  let earned = 0;
  for (const skillId of role.skillIds) {
    const level = levelFor(profile, skillId);
    earned += Math.min(level, target) / target;
    if (level >= 2) {
      strengths.push(skillName(skillId));
    } else {
      missing.push(skillName(skillId));
    }
  }
  const score = role.skillIds.length === 0 ? 0 : Math.round((earned / role.skillIds.length) * 100);
  return { score, strengths, missing };
}

/** Role recommendations for the selected career, best match first. */
export function recommendRoles(profile: Profile, career: CareerPath | undefined): RoleMatch[] {
  if (!career) {
    return [];
  }
  return career.roles
    .map((role) => {
      const { score, strengths, missing } = scoreRole(role, profile);
      const reasons = [
        score >= STRONG_ROLE_MATCH
          ? 'Your current skills cover most of this role'
          : 'A realistic stretch role',
        missing.length > 0
          ? `Close ${missing.length} gap${missing.length === 1 ? '' : 's'} to strengthen it`
          : 'All core skills started',
      ];
      return {
        roleId: role.id,
        title: role.title,
        level: role.level,
        matchScore: score,
        strengths,
        missingSkills: missing,
        reasons,
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}
