import { getCareer } from '@shared/data/careers';
import { computeNextBestAction } from '@shared/engine/next-action';
import { computeSkillGaps } from '@shared/engine/gaps';
import { effectiveProfile } from '@shared/engine/evidence';
import { computeReadiness } from '@shared/engine/readiness';
import { roadmapPercent } from '@shared/engine/roadmap';
import type {
  AgentContext,
  AgentResponse,
  DiscoverContext,
  DiscoverResponse,
} from '@shared/schemas/api';
import type { CareerState } from '@shared/types';
import { ApiClientError, postAi } from '@/lib/api';

export type AiResult<T> =
  | { readonly status: 'ok'; readonly data: T }
  | { readonly status: 'offline'; readonly reason: string };

/** Privacy-preserving agent context: no email, id or free-text profile fields. */
export function buildAgentContext(state: CareerState): AgentContext {
  const profile = effectiveProfile(state.profile, state.roadmap);
  const career = getCareer(profile.goalCareerId);
  const readiness = computeReadiness(state);
  const gaps = computeSkillGaps(profile, career)
    .slice(0, 5)
    .map((gap) => ({ name: gap.name, current: gap.current, target: gap.target }));
  return {
    name: profile.name.split(' ')[0] ?? 'Student',
    education: profile.education,
    year: profile.year,
    goal: career?.title ?? 'Not chosen yet',
    readiness: readiness.total,
    readinessLabel: readiness.label,
    gaps,
    nextAction: computeNextBestAction(state).title,
    roadmapProgress: roadmapPercent(state.roadmap),
    projects: state.projects.slice(0, 5).map((project) => project.title),
    applications: state.applications.length,
    modules: ['discover', 'roadmap', 'learn', 'build', 'opportunities', 'identity', 'jobs'],
  };
}

/** Discovery request; the server validates and grounds the model in the catalog. */
export async function discoverWithAi(
  state: CareerState,
  ambition: string,
): Promise<AiResult<DiscoverResponse>> {
  const profile = effectiveProfile(state.profile, state.roadmap);
  const context: DiscoverContext = {
    name: profile.name.split(' ')[0] ?? 'Student',
    education: profile.education,
    year: profile.year,
    interests: [...profile.interests],
    skills: profile.skills.map((skill) => ({ name: skill.name, level: skill.level })),
    ambition,
  };
  try {
    const data = await postAi<DiscoverResponse>('/api/ai/discover', { context }, profile.id);
    return { status: 'ok', data };
  } catch (error) {
    return { status: 'offline', reason: offlineReason(error) };
  }
}

/** Agent request with the full connected context. */
export async function askAgentWithAi(
  state: CareerState,
  question: string,
): Promise<AiResult<AgentResponse>> {
  try {
    const data = await postAi<AgentResponse>(
      '/api/ai/agent',
      { question, context: buildAgentContext(state) },
      state.profile.id,
    );
    return { status: 'ok', data };
  } catch (error) {
    return { status: 'offline', reason: offlineReason(error) };
  }
}

function offlineReason(error: unknown): string {
  if (error instanceof ApiClientError) {
    if (error.code === 'RATE_LIMITED') {
      return 'AI is busy (rate limited). Rule-based guidance is shown below.';
    }
    if (error.code === 'AI_UNAVAILABLE' || error.code === 'AI_INVALID_RESPONSE') {
      return 'AI offline: rule-based suggestions are being used.';
    }
  }
  return 'AI offline: rule-based suggestions are being used.';
}
