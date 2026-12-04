import type { CareerPath, CareerPhase } from '../data/careers';
import { getSkillDefinition } from '../data/skills';
import type { Horizon, Milestone, Profile, Roadmap, RoadmapTask } from '../types';
import { levelFor } from './gaps';

export interface RoadmapTaskContext {
  readonly milestone: Milestone;
  readonly task: RoadmapTask;
}

const WEEK_RANGES: Readonly<Record<Horizon, { readonly start: number; readonly span: number }>> = {
  short: { start: 1, span: 6 },
  medium: { start: 7, span: 10 },
  long: { start: 17, span: 8 },
};

const HORIZON_LABELS: Readonly<Record<Horizon, string>> = {
  short: 'Short term (weeks 1-6)',
  medium: 'Medium term (weeks 7-16)',
  long: 'Long term (weeks 17-24)',
};

/** Label shown above each roadmap column. */
export function horizonLabel(horizon: Horizon): string {
  return HORIZON_LABELS[horizon];
}

const weekFor = (horizon: Horizon, index: number, count: number): number => {
  const range = WEEK_RANGES[horizon];
  return range.start + Math.floor((index * range.span) / Math.max(1, count));
};

interface TaskAddress {
  readonly careerId: string;
  readonly phaseIndex: number;
  readonly taskIndex: number;
}

const learningTask = (
  skillId: string,
  address: TaskAddress,
  horizon: Horizon,
  week: number,
): RoadmapTask => {
  const skill = getSkillDefinition(skillId);
  const name = skill?.name ?? skillId;
  return {
    id: `${address.careerId}-m${address.phaseIndex}-t${address.taskIndex}`,
    title: `Build working knowledge of ${name}`,
    detail: skill
      ? `${skill.blurb} Finish one focused module, then explain the idea in your own words.`
      : 'Finish one focused module and explain the idea in your own words.',
    skillIds: [skillId],
    week,
    horizon,
    done: false,
    completedAt: null,
  };
};

const targetFor = (career: CareerPath, skillId: string): number =>
  career.requiredSkills.find((requirement) => requirement.skillId === skillId)?.target ?? 3;

function phaseTasks(
  profile: Profile,
  career: CareerPath,
  phase: CareerPhase,
  phaseIndex: number,
): RoadmapTask[] {
  const openSkills = phase.skillIds.filter(
    (skillId) => levelFor(profile, skillId) < targetFor(career, skillId),
  );
  const skillsToLearn = openSkills.length > 0 ? openSkills : phase.skillIds.slice(0, 1);
  const learningTasks = skillsToLearn.map((skillId, taskIndex) =>
    learningTask(
      skillId,
      { careerId: career.id, phaseIndex, taskIndex },
      phase.horizon,
      weekFor(phase.horizon, taskIndex, skillsToLearn.length + 1),
    ),
  );
  const projectTask: RoadmapTask = {
    id: `${career.id}-m${phaseIndex}-t${skillsToLearn.length}`,
    title: `Create a small artefact for "${phase.title}"`,
    detail:
      'Build the smallest version you can demo, write two sentences on what it proves, and link it in Build & Showcase.',
    skillIds: phase.skillIds,
    week: weekFor(phase.horizon, skillsToLearn.length, skillsToLearn.length + 1),
    horizon: phase.horizon,
    done: false,
    completedAt: null,
  };
  return [...learningTasks, projectTask];
}

/**
 * Generates a 24-week roadmap from the selected career's phases. Skills the
 * learner already meets are skipped, so the plan starts where they actually are.
 */
export function generateRoadmap(profile: Profile, career: CareerPath): Roadmap {
  const milestones: Milestone[] = career.phases.map((phase, phaseIndex) => ({
    id: `${career.id}-m${phaseIndex}`,
    title: phase.title,
    description: phase.description,
    horizon: phase.horizon,
    skillIds: phase.skillIds,
    tasks: phaseTasks(profile, career, phase, phaseIndex),
    done: false,
    completedAt: null,
  }));

  return { careerId: career.id, generatedAt: new Date().toISOString(), milestones };
}

/** The next incomplete task in roadmap order, with its parent milestone. */
export function nextTask(roadmap: Roadmap | null): RoadmapTaskContext | null {
  if (!roadmap) {
    return null;
  }
  for (const milestone of roadmap.milestones) {
    const task = milestone.tasks.find((candidate) => !candidate.done);
    if (task) {
      return { milestone, task };
    }
  }
  return null;
}

/** Percentage of tasks completed across the whole roadmap. */
export function roadmapPercent(roadmap: Roadmap | null): number {
  if (!roadmap) {
    return 0;
  }
  const tasks = roadmap.milestones.flatMap((milestone) => milestone.tasks);
  if (tasks.length === 0) {
    return 0;
  }
  return Math.round((tasks.filter((task) => task.done).length / tasks.length) * 100);
}

/** Tasks that are due within the given week window and still open. */
export function upcomingTasks(roadmap: Roadmap | null, week: number, limit: number): RoadmapTask[] {
  if (!roadmap) {
    return [];
  }
  return roadmap.milestones
    .flatMap((milestone) => milestone.tasks)
    .filter((task) => !task.done && task.week >= week)
    .sort((a, b) => a.week - b.week)
    .slice(0, limit);
}
