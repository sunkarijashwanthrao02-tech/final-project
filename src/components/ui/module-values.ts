import { getCareer } from '@shared/data/careers';
import { computeSkillGaps } from '@shared/engine/gaps';
import type { ModuleKey } from '@shared/engine/modules';
import { computeReadiness, roadmapProgress } from '@shared/engine/readiness';
import type { CareerState } from '@shared/types';

const skillCount = (state: CareerState): string => `${state.profile.skills.length} skills`;

const VALUES: Readonly<Record<ModuleKey, (state: CareerState) => string>> = {
  dashboard: (state) => `${computeReadiness(state).total}/100`,
  discover: (state) => (state.profile.goalCareerId ? 'goal set' : 'no goal yet'),
  roadmap: (state) => (state.roadmap ? `${roadmapProgress(state.roadmap)}% done` : 'not planned'),
  learn: (state) =>
    `${computeSkillGaps(state.profile, getCareer(state.profile.goalCareerId)).length} gaps`,
  build: (state) => `${state.projects.length} projects`,
  opportunities: (state) => `${state.applications.length} saved`,
  identity: skillCount,
  profile: skillCount,
  jobs: (state) => `${state.applications.length} applications`,
  agent: (state) => `${state.chat.length} messages`,
  assessment: (state) => `${state.assessments.length} checks`,
  interview: (state) => `${state.interviews.length} sessions`,
};

/**
 * Returns the live value shown next to a module in the "Connected to" strip.
 * Values are derived from the shared career state, never hard-coded.
 */
export function moduleValue(key: ModuleKey, state: CareerState): string {
  return VALUES[key](state);
}
