import { getCareer } from '../../data/careers';
import { skillName } from '../../data/skills';
import type { CareerState, Profile, Roadmap, Skill, SkillLevel, SkillSource } from '../../types';
import { applyAction, changeEntry } from '../action-core';
import { effectiveProfile } from '../evidence';
import { clampLevel } from '../gaps';
import { newId } from '../ids';
import { generateRoadmap } from '../roadmap';

const markMilestones = (roadmap: Roadmap, now: string): Roadmap => ({
  ...roadmap,
  milestones: roadmap.milestones.map((milestone) => {
    const done = milestone.tasks.length > 0 && milestone.tasks.every((task) => task.done);
    return { ...milestone, done, completedAt: done ? (milestone.completedAt ?? now) : null };
  }),
});

/** Generates (or regenerates) the 24-week roadmap from the current goal. */
export function generatePlan(state: CareerState, now: Date = new Date()): CareerState {
  const career = getCareer(state.profile.goalCareerId);
  if (!career) {
    return state;
  }
  const roadmap = generateRoadmap(effectiveProfile(state.profile, state.roadmap), career);
  const taskCount = roadmap.milestones.flatMap((milestone) => milestone.tasks).length;
  return applyAction(
    state,
    { ...state, roadmap },
    { title: 'Roadmap generated', module: 'roadmap' },
    [
      changeEntry(
        'roadmap',
        `${roadmap.milestones.length} milestones and ${taskCount} tasks created`,
        'content',
      ),
      changeEntry('learn', 'Learning sequence updated from your gaps', 'info'),
    ],
    now,
  );
}

/** Applies a done/reopened state to one task and reports its title. */
function toggleTask(
  roadmap: Roadmap,
  taskId: string,
  done: boolean,
  at: string,
): { roadmap: Roadmap; title: string } {
  let title = '';
  const milestones = roadmap.milestones.map((milestone) => ({
    ...milestone,
    tasks: milestone.tasks.map((task) => {
      if (task.id !== taskId) {
        return task;
      }
      title = task.title;
      return { ...task, done, completedAt: done ? at : null };
    }),
  }));
  return { roadmap: { ...roadmap, milestones }, title };
}

/** Toggles one roadmap task and recomputes milestone, skills and readiness. */
export function setTaskDone(
  state: CareerState,
  taskId: string,
  done: boolean,
  now: Date = new Date(),
): CareerState {
  if (!state.roadmap) {
    return state;
  }
  const at = now.toISOString();
  const toggled = toggleTask(state.roadmap, taskId, done, at);
  if (!toggled.title) {
    return state;
  }
  const verb = done ? 'Completed' : 'Reopened';
  return applyAction(
    state,
    { ...state, roadmap: markMilestones(toggled.roadmap, at) },
    { title: done ? 'Task completed' : 'Task reopened', module: 'roadmap' },
    [
      changeEntry('roadmap', `${verb}: ${toggled.title}`, 'progress'),
      changeEntry(
        'learn',
        done ? 'Skill evidence and gaps recalculated' : 'Skill evidence rolled back',
        'skill',
      ),
    ],
    now,
  );
}

const upsertSkill = (
  skills: readonly Skill[],
  skillId: string,
  level: SkillLevel,
  source: SkillSource,
  now: string,
): Skill[] => {
  const existing = skills.find((skill) => skill.id === skillId);
  if (existing) {
    return skills.map((skill) =>
      skill.id === skillId ? { ...skill, level, source, updatedAt: now } : skill,
    );
  }
  return [...skills, { id: skillId, name: skillName(skillId), level, source, updatedAt: now }];
};

/**
 * Records a calibrated skill check. The inferred level can only raise the
 * stored level, never lower it, because self-reporting is conservative.
 */
export function recordAssessment(
  state: CareerState,
  skillId: string,
  points: number,
  maxPoints: number,
  now: Date = new Date(),
): CareerState {
  const at = now.toISOString();
  const inferred = maxPoints > 0 ? clampLevel((points / maxPoints) * 5) : 0;
  const current = state.profile.skills.find((skill) => skill.id === skillId)?.level ?? 0;
  const nextLevel = clampLevel(Math.max(current, inferred));
  const skills = upsertSkill(state.profile.skills, skillId, nextLevel, 'assessment', at);
  const profile: Profile = { ...state.profile, skills, updatedAt: at };
  const assessments = [
    ...state.assessments,
    { id: newId('assessment'), at, skillIds: [skillId], correct: points, total: maxPoints },
  ];
  return applyAction(
    state,
    { ...state, profile, assessments },
    { title: 'Skill check recorded', module: 'assessment' },
    [
      changeEntry(
        'assessment',
        `${skillName(skillId)}: ${points}/${maxPoints} → level ${nextLevel}`,
        'skill',
      ),
      changeEntry('learn', 'Gap map refreshed from new evidence', 'info'),
    ],
    now,
  );
}

/** Result of one mock-interview session. */
export interface InterviewResult {
  readonly role: string;
  readonly score: number;
  readonly answered: number;
  readonly total: number;
}

/** Records a mock interview result; the market readiness score reads from it. */
export function recordInterview(
  state: CareerState,
  result: InterviewResult,
  now: Date = new Date(),
): CareerState {
  const at = now.toISOString();
  const { role, answered, total } = result;
  const safeScore = Math.max(0, Math.min(100, Math.round(result.score)));
  const interviews = [
    ...state.interviews,
    { id: newId('interview'), at, role, score: safeScore, answered, total },
  ];
  return applyAction(
    state,
    { ...state, interviews },
    { title: 'Mock interview completed', module: 'interview' },
    [
      changeEntry(
        'interview',
        `${role}: ${safeScore}/100 across ${answered}/${total} answers`,
        'progress',
      ),
      changeEntry('jobs', 'Job readiness updated from interview performance', 'readiness'),
    ],
    now,
  );
}
