import { describe, expect, it } from 'vitest';
import { createDemoState } from '@shared/data/demo';
import { getCareer } from '@shared/data/careers';
import { generatePlan, setTaskDone } from '@shared/engine/actions';
import { effectiveProfile } from '@shared/engine/evidence';
import {
  generateRoadmap,
  horizonLabel,
  nextTask,
  roadmapPercent,
  upcomingTasks,
} from '@shared/engine/roadmap';

const NOW = new Date('2026-12-04T10:00:00Z');

describe('roadmap generation', () => {
  it('creates one milestone per career phase with sequential task ids', () => {
    const state = createDemoState(NOW);
    const career = getCareer(state.profile.goalCareerId);
    expect(career).toBeDefined();
    if (!career) {
      return;
    }
    const roadmap = generateRoadmap(effectiveProfile(state.profile, state.roadmap), career);
    expect(roadmap.careerId).toBe(career.id);
    expect(roadmap.milestones).toHaveLength(career.phases.length);
    const ids = roadmap.milestones.flatMap((milestone) => milestone.tasks.map((task) => task.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => id.startsWith(career.id))).toBe(true);
  });

  it('schedules every task inside the 24-week window', () => {
    const state = createDemoState(NOW);
    const career = getCareer(state.profile.goalCareerId);
    if (!career) {
      throw new Error('demo career missing');
    }
    const roadmap = generateRoadmap(state.profile, career);
    for (const milestone of roadmap.milestones) {
      for (const task of milestone.tasks) {
        expect(task.week).toBeGreaterThanOrEqual(1);
        expect(task.week).toBeLessThanOrEqual(24);
        expect(task.horizon).toBe(milestone.horizon);
      }
    }
  });

  it('regenerating the plan produces the same task ids for the same profile', () => {
    const state = createDemoState(NOW);
    const once = generatePlan(state, NOW);
    const twice = generatePlan(once, NOW);
    expect(twice.roadmap?.milestones.map((milestone) => milestone.id)).toEqual(
      once.roadmap?.milestones.map((milestone) => milestone.id),
    );
  });

  it('returns the first open task and its milestone', () => {
    const state = createDemoState(NOW);
    const upcoming = nextTask(state.roadmap);
    expect(upcoming).not.toBeNull();
    expect(upcoming?.task.done).toBe(false);
    expect(upcoming?.milestone.tasks).toContain(upcoming?.task);
  });

  it('handles an empty roadmap without throwing', () => {
    expect(nextTask(null)).toBeNull();
    expect(roadmapPercent(null)).toBe(0);
    expect(upcomingTasks(null, 1, 3)).toEqual([]);
  });

  it('labels every horizon', () => {
    expect(horizonLabel('short')).toContain('weeks');
    expect(horizonLabel('medium')).toContain('weeks');
    expect(horizonLabel('long')).toContain('weeks');
  });
});

describe('completing roadmap tasks', () => {
  it('marks the task done, records a change notice and never lowers readiness', () => {
    const state = createDemoState(NOW);
    const task = nextTask(state.roadmap)?.task;
    expect(task).toBeDefined();
    if (!task) {
      return;
    }
    const before = state.readinessHistory.at(-1)?.score ?? 0;
    const next = setTaskDone(state, task.id, true, NOW);
    const updated = next.roadmap?.milestones
      .flatMap((milestone) => milestone.tasks)
      .find((item) => item.id === task.id);
    expect(updated?.done).toBe(true);
    expect(updated?.completedAt).toBe(NOW.toISOString());
    expect(next.lastChange?.title).toBe('Task completed');
    expect(next.lastChange?.entries.some((entry) => entry.kind === 'readiness')).toBe(true);
    expect(next.readinessHistory.at(-1)?.score ?? 0).toBeGreaterThanOrEqual(before);
    expect(next.activities[0]?.module).toBe('roadmap');
  });

  it('reopening a task restores it and explains the rollback', () => {
    const state = createDemoState(NOW);
    const task = nextTask(state.roadmap)?.task;
    if (!task) {
      throw new Error('no task');
    }
    const done = setTaskDone(state, task.id, true, NOW);
    const reopened = setTaskDone(done, task.id, false, NOW);
    expect(reopened.lastChange?.title).toBe('Task reopened');
    expect(reopened.lastChange?.entries.some((entry) => entry.message.includes('Reopened'))).toBe(
      true,
    );
  });

  it('ignores unknown task ids', () => {
    const state = createDemoState(NOW);
    expect(setTaskDone(state, 'missing-task', true, NOW)).toBe(state);
  });
});

describe('roadmap edge cases', () => {
  it('handles missing and empty roadmaps', () => {
    expect(nextTask(null)).toBeNull();
    expect(roadmapPercent(null)).toBe(0);
    expect(roadmapPercent({ careerId: 'x', generatedAt: NOW.toISOString(), milestones: [] })).toBe(
      0,
    );
    expect(upcomingTasks(null, 1, 3)).toEqual([]);
    expect(
      upcomingTasks({ careerId: 'x', generatedAt: NOW.toISOString(), milestones: [] }, 1, 3),
    ).toEqual([]);
  });

  it('returns sorted upcoming tasks within the window', () => {
    const tasks = upcomingTasks(createDemoState(NOW).roadmap, 1, 3);
    expect(tasks.length).toBeGreaterThan(0);
    expect(tasks.length).toBeLessThanOrEqual(3);
    expect(tasks.every((task) => !task.done && task.week >= 1)).toBe(true);
    const weeks = tasks.map((task) => task.week);
    expect([...weeks].sort((a, b) => a - b)).toEqual(weeks);
  });

  it('reports a fully completed roadmap at 100%', () => {
    const state = createDemoState(NOW);
    const finished = {
      ...state.roadmap!,
      milestones: state.roadmap!.milestones.map((milestone) => ({
        ...milestone,
        tasks: milestone.tasks.map((task) => ({ ...task, done: true })),
      })),
    };
    expect(roadmapPercent(finished)).toBe(100);
    expect(nextTask(finished)).toBeNull();
    expect(upcomingTasks(finished, 1, 3)).toEqual([]);
  });
});
