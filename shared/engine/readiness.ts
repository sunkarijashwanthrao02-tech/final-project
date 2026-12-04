import { getCareer } from '../data/careers';
import type {
  Application,
  CareerState,
  InterviewAttempt,
  Project,
  ReadinessSnapshot,
  Roadmap,
} from '../types';
import {
  APPLICATION_TARGET,
  IDENTITY_CHECKS,
  INTERVIEW_TARGET,
  MARKET_WEIGHTS,
  MOMENTUM_TARGET_TASKS,
  MOMENTUM_WINDOW_DAYS,
  PORTFOLIO_TARGET_PROJECTS,
  PROJECT_WEIGHTS,
  READINESS_LABELS,
  READINESS_WEIGHTS,
} from './constants';
import { computeSkillGaps, skillReadiness } from './gaps';

export interface ReadinessBreakdown {
  readonly skills: number;
  readonly roadmap: number;
  readonly portfolio: number;
  readonly market: number;
  readonly consistency: number;
  readonly total: number;
  readonly label: string;
}

/** Readiness inputs are intentionally narrow so tests can build small fixtures. */
export type ReadinessInput = Pick<
  CareerState,
  'profile' | 'roadmap' | 'projects' | 'applications' | 'interviews'
>;

const clampPercent = (value: number): number => Math.max(0, Math.min(100, Math.round(value)));

/** Human-readable label for a 0-100 readiness score. */
export function readinessLabel(score: number): string {
  return READINESS_LABELS.find((entry) => score >= entry.min)?.label ?? 'Exploring';
}

/** Share of roadmap tasks that are complete. */
export function roadmapProgress(roadmap: Roadmap | null): number {
  if (!roadmap) {
    return 0;
  }
  const tasks = roadmap.milestones.flatMap((milestone) => milestone.tasks);
  if (tasks.length === 0) {
    return 0;
  }
  return clampPercent((tasks.filter((task) => task.done).length / tasks.length) * 100);
}

/** Portfolio score: shipped projects count fully, in-progress work partially. */
export function portfolioScore(projects: readonly Project[]): number {
  const weighted = projects.reduce((sum, project) => sum + PROJECT_WEIGHTS[project.status], 0);
  return clampPercent((weighted / PORTFOLIO_TARGET_PROJECTS) * 100);
}

const MS_PER_HOUR = 3_600_000;
const HOURS_PER_DAY = 24;

const daysAgo = (iso: string, now: Date): number =>
  (now.getTime() - new Date(iso).getTime()) / (MS_PER_HOUR * HOURS_PER_DAY);

/** Momentum score: recent completed tasks relative to a weekly target. */
export function consistencyScore(roadmap: Roadmap | null, now: Date = new Date()): number {
  if (!roadmap) {
    return 0;
  }
  const recent = roadmap.milestones
    .flatMap((milestone) => milestone.tasks)
    .filter(
      (task) =>
        task.done && task.completedAt && daysAgo(task.completedAt, now) <= MOMENTUM_WINDOW_DAYS,
    );
  return clampPercent((recent.length / MOMENTUM_TARGET_TASKS) * 100);
}

/** Professional identity completeness across headline, skills, project and resume bullets. */
export function identityScore(
  profile: CareerState['profile'],
  projects: readonly Project[],
): number {
  const checks = [
    profile.headline.trim().length > 0,
    profile.skills.length >= 3,
    projects.some((project) => project.status === 'shipped'),
    profile.interests.length > 0,
  ];
  const passed = checks.filter(Boolean).length;
  return clampPercent((passed / IDENTITY_CHECKS) * 100);
}

/** Market signal: applications, interview practice and identity completeness. */
export function marketScore(
  applications: readonly Application[],
  interviews: readonly InterviewAttempt[],
  profile: CareerState['profile'],
  projects: readonly Project[],
): number {
  const applicationPart = Math.min(1, applications.length / APPLICATION_TARGET);
  const interviewPart = Math.min(1, interviews.length / INTERVIEW_TARGET);
  const identityPart = identityScore(profile, projects) / 100;
  return clampPercent(
    (applicationPart * MARKET_WEIGHTS.applications +
      interviewPart * MARKET_WEIGHTS.interview +
      identityPart * MARKET_WEIGHTS.identity) *
      100,
  );
}

/**
 * Computes the Career Readiness Score (0-100) from five weighted components.
 * The result is deterministic and fully explained in the dashboard breakdown.
 */
export function computeReadiness(
  input: ReadinessInput,
  now: Date = new Date(),
): ReadinessBreakdown {
  const career = getCareer(input.profile.goalCareerId);
  const gaps = computeSkillGaps(input.profile, career);
  const skills = skillReadiness(gaps);
  const roadmap = roadmapProgress(input.roadmap);
  const portfolio = portfolioScore(input.projects);
  const market = marketScore(input.applications, input.interviews, input.profile, input.projects);
  const consistency = consistencyScore(input.roadmap, now);
  const total = clampPercent(
    skills * READINESS_WEIGHTS.skills +
      roadmap * READINESS_WEIGHTS.roadmap +
      portfolio * READINESS_WEIGHTS.portfolio +
      market * READINESS_WEIGHTS.market +
      consistency * READINESS_WEIGHTS.consistency,
  );
  return { skills, roadmap, portfolio, market, consistency, total, label: readinessLabel(total) };
}

/** Builds a persisted snapshot from a readiness breakdown. */
export function toSnapshot(
  breakdown: ReadinessBreakdown,
  id: string,
  at: string,
): ReadinessSnapshot {
  return {
    id,
    at,
    score: breakdown.total,
    skills: breakdown.skills,
    roadmap: breakdown.roadmap,
    portfolio: breakdown.portfolio,
    market: breakdown.market,
    consistency: breakdown.consistency,
    label: breakdown.label,
  };
}
