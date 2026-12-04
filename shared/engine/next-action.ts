import { getCareer, type CareerPath } from '../data/careers';
import { skillName } from '../data/skills';
import type { CareerState } from '../types';
import type { ModuleKey } from './modules';
import { computeSkillGaps } from './gaps';
import { computeReadiness, type ReadinessBreakdown } from './readiness';
import { nextTask } from './roadmap';

export interface NextBestAction {
  readonly id: string;
  readonly title: string;
  readonly reason: string;
  readonly href: string;
  readonly module: ModuleKey;
  readonly cta: string;
}

const FIRST_APPLICATION_READINESS = 45;
const MODULE_BY_PATH: Readonly<Record<string, ModuleKey>> = {
  '/discover': 'discover',
  '/roadmap': 'roadmap',
  '/assessment': 'assessment',
  '/build': 'build',
  '/opportunities': 'opportunities',
  '/interview': 'interview',
  '/agent': 'agent',
};
const INTERVIEW_PRACTICE_READINESS = 60;

const action = (
  id: string,
  title: string,
  reason: string,
  href: string,
  cta: string,
): NextBestAction => ({
  id,
  title,
  reason,
  href,
  module: MODULE_BY_PATH[href] ?? 'dashboard',
  cta,
});

function chooseDirection(): NextBestAction {
  return action(
    'choose-direction',
    'Choose a direction',
    'No goal is set yet, so every recommendation would be generic. Start with three explainable paths.',
    '/discover',
    'Run Discover',
  );
}

function buildRoadmap(career: CareerPath): NextBestAction {
  return action(
    'build-roadmap',
    `Generate your ${career.title} roadmap`,
    `Your goal is ${career.title}, but you have no weekly plan. The roadmap turns your gaps into 24 weeks of tasks.`,
    '/roadmap',
    'Open Roadmap',
  );
}

function calibrateSkills(): NextBestAction {
  return action(
    'calibrate-skills',
    'Calibrate your skill levels',
    'Self-reported levels are a starting point. A five-question check makes your gap map and readiness more honest.',
    '/assessment',
    'Start Skill Check',
  );
}

function upcomingTask(state: CareerState): NextBestAction | null {
  const upcoming = nextTask(state.roadmap);
  if (!upcoming) {
    return null;
  }
  const skills = upcoming.task.skillIds.slice(0, 2).map(skillName).join(' and ');
  return action(
    'next-task',
    `Complete: ${upcoming.task.title}`,
    `This is the next open task in "${upcoming.milestone.title}" (week ${upcoming.task.week}). It builds evidence for ${skills}.`,
    '/roadmap',
    'Open Roadmap',
  );
}

function startProject(career: CareerPath): NextBestAction {
  return action(
    'start-project',
    'Start your first project',
    `Portfolio is 15% of readiness and you have none yet. Project ideas are matched to ${career.title} and your open gaps.`,
    '/build',
    'Browse Project Ideas',
  );
}

function saveOpportunity(readiness: ReadinessBreakdown): NextBestAction {
  return action(
    'first-opportunity',
    'Save one opportunity to your tracker',
    `Readiness is ${readiness.total} (${readiness.label}). Applying now turns practice into market signal.`,
    '/opportunities',
    'See Matches',
  );
}

function practiseInterview(readiness: ReadinessBreakdown): NextBestAction {
  return action(
    'practice-interview',
    'Run a mock interview',
    `Readiness is ${readiness.total}, so interview practice is the highest-leverage next step before applying widely.`,
    '/interview',
    'Open Simulator',
  );
}

function agentReview(
  state: CareerState,
  career: CareerPath,
  readiness: ReadinessBreakdown,
): NextBestAction {
  const focus = computeSkillGaps(state.profile, career).find((gap) => gap.gap > 0);
  const reason = focus
    ? `You are on track at ${readiness.total}. The biggest open gap is ${focus.name} (${focus.current}/${focus.target}). Ask the agent to adjust the plan.`
    : `You have met every target skill and readiness is ${readiness.total}. Ask the agent to raise the bar.`;
  return action(
    'ask-agent',
    'Review your plan with the AI Career Agent',
    reason,
    '/agent',
    'Open Agent',
  );
}

/**
 * Picks the single most useful next step from real state. Each branch explains
 * why it matters now, and the reason always cites the numbers that triggered it.
 */
export function computeNextBestAction(state: CareerState): NextBestAction {
  const career = getCareer(state.profile.goalCareerId);
  if (!career) {
    return chooseDirection();
  }
  if (!state.roadmap) {
    return buildRoadmap(career);
  }
  if (state.assessments.length === 0) {
    return calibrateSkills();
  }
  const task = upcomingTask(state);
  if (task) {
    return task;
  }
  if (state.projects.length === 0) {
    return startProject(career);
  }
  const readiness = computeReadiness(state);
  if (state.applications.length === 0 && readiness.total >= FIRST_APPLICATION_READINESS) {
    return saveOpportunity(readiness);
  }
  if (readiness.total >= INTERVIEW_PRACTICE_READINESS && state.interviews.length === 0) {
    return practiseInterview(readiness);
  }
  return agentReview(state, career, readiness);
}
