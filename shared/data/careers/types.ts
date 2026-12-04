import type { Horizon, SkillLevel } from '../../types';

export interface SkillRequirement {
  readonly skillId: string;
  readonly target: SkillLevel;
  readonly weight: number;
}

export interface CareerPhase {
  readonly horizon: Horizon;
  readonly title: string;
  readonly description: string;
  readonly skillIds: readonly string[];
}

export interface RoleTemplate {
  readonly id: string;
  readonly title: string;
  readonly level: 'Internship' | 'Entry-level' | 'New grad';
  readonly skillIds: readonly string[];
}

export interface ProjectIdea {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly tech: readonly string[];
  readonly skillIds: readonly string[];
  readonly difficulty: 'starter' | 'intermediate' | 'advanced';
}

export interface CareerPath {
  readonly id: string;
  readonly title: string;
  readonly tagline: string;
  readonly summary: string;
  readonly interests: readonly string[];
  readonly requiredSkills: readonly SkillRequirement[];
  readonly phases: readonly CareerPhase[];
  readonly roles: readonly RoleTemplate[];
  readonly projectIdeas: readonly ProjectIdea[];
}

/** Concise constructor for a weighted skill requirement. */
export const req = (skillId: string, target: SkillLevel, weight = 1): SkillRequirement => ({
  skillId,
  target,
  weight,
});
