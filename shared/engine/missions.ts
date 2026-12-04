import type { CareerState } from '../types';
import { nextTask } from './roadmap';

export interface DailyMission {
  readonly id: string;
  readonly title: string;
  readonly detail: string;
  readonly href: string;
  readonly done: boolean;
}

const startOfDay = (date: Date): number =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** True when an ISO timestamp falls on the same calendar day as `now`. */
export function isToday(iso: string, now: Date): boolean {
  return startOfDay(new Date(iso)) === startOfDay(now);
}

/**
 * Three missions that reset daily. They reference real state so completing one
 * is reflected immediately, rather than a cosmetic checklist.
 */
export function dailyMissions(state: CareerState, now: Date = new Date()): DailyMission[] {
  const task = nextTask(state.roadmap);
  const assessedToday = state.assessments.some((attempt) => isToday(attempt.at, now));
  const appliedToday = state.applications.some((application) =>
    isToday(application.appliedAt, now),
  );
  return [
    {
      id: 'focus-task',
      title: task ? task.task.title : 'Review your roadmap',
      detail: task
        ? `Week ${task.task.week} · ${task.milestone.title}`
        : 'Every task is complete. Set a new goal.',
      href: task ? '/roadmap' : '/discover',
      done: !task && Boolean(state.roadmap),
    },
    {
      id: 'practice',
      title: 'Run one five-question skill check',
      detail: 'Keeps your gap map honest.',
      href: '/assessment',
      done: assessedToday,
    },
    {
      id: 'explore',
      title: 'Save one opportunity',
      detail: 'Ranked by your goal and gaps.',
      href: '/opportunities',
      done: appliedToday,
    },
  ];
}

/** Number of missions completed today, for the dashboard ring. */
export function missionProgress(missions: readonly DailyMission[]): {
  done: number;
  total: number;
} {
  return { done: missions.filter((mission) => mission.done).length, total: missions.length };
}
