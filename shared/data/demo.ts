import type { CareerState, Profile, ReadinessSnapshot, Roadmap } from '../types';
import { evaluateAchievements } from '../engine/achievements';
import { readinessLabel, computeReadiness, toSnapshot } from '../engine/readiness';
import { generateRoadmap } from '../engine/roadmap';
import { getCareer } from './careers';
import {
  isoDaysAgo,
  seedActivities,
  seedApplications,
  seedAssessments,
  seedProjects,
} from './demo-seeds';

export const DEMO_PROFILE: Omit<Profile, 'createdAt' | 'updatedAt'> = {
  id: 'demo-student',
  name: 'Aarav Sharma',
  email: 'aarav.demo@careeros.app',
  headline: 'First-year B.Tech student building toward AI engineering',
  education: 'btech',
  institution: 'National Institute of Technology',
  year: 1,
  interests: ['AI & Machine Learning', 'Software Engineering'],
  goalCareerId: 'ai-engineer',
  goalStatement: 'Become an AI Engineer who ships useful LLM products',
  weeklyHours: 8,
  skills: [
    { id: 'prog-c', name: 'C programming', level: 2, source: 'self', updatedAt: '' },
    { id: 'prog-python', name: 'Python', level: 1, source: 'self', updatedAt: '' },
    { id: 'communication', name: 'Communication', level: 2, source: 'self', updatedAt: '' },
    {
      id: 'problem-solving',
      name: 'Structured problem solving',
      level: 2,
      source: 'self',
      updatedAt: '',
    },
  ],
  onboardingComplete: true,
  tourComplete: false,
};

const seedRoadmap = (profile: Profile, now: Date): Roadmap => {
  const career = getCareer(profile.goalCareerId);
  if (!career) {
    return { careerId: '', generatedAt: now.toISOString(), milestones: [] };
  }
  const roadmap = generateRoadmap(profile, career);
  const doneDays = [12, 9, 4];
  let flatIndex = 0;
  return {
    ...roadmap,
    milestones: roadmap.milestones.map((milestone) => {
      const tasks = milestone.tasks.map((task) => {
        const days = doneDays[flatIndex];
        flatIndex += 1;
        if (days === undefined) {
          return task;
        }
        return { ...task, done: true, completedAt: isoDaysAgo(now, days) };
      });
      const done = tasks.every((task) => task.done);
      return { ...milestone, tasks, done, completedAt: done ? isoDaysAgo(now, 4) : null };
    }),
  };
};

const seedHistory = (score: number, now: Date): ReadinessSnapshot[] => {
  const factors = [0.55, 0.7, 0.86];
  const earlier = factors.map((factor, index) => {
    const value = Math.round(score * factor);
    return {
      id: `demo-readiness-${index}`,
      at: isoDaysAgo(now, (factors.length - index) * 7),
      score: value,
      skills: value,
      roadmap: value,
      portfolio: value,
      market: value,
      consistency: value,
      label: readinessLabel(value),
    };
  });
  return [...earlier];
};

/** Builds the one-click demo student: first-year B.Tech, C plus basic Python, AI goal. */
export function createDemoState(now: Date = new Date()): CareerState {
  const at = now.toISOString();
  const profile: Profile = {
    ...DEMO_PROFILE,
    skills: DEMO_PROFILE.skills.map((skill) => ({ ...skill, updatedAt: at })),
    createdAt: at,
    updatedAt: at,
  };
  const base: CareerState = {
    version: 1,
    profile,
    roadmap: seedRoadmap(profile, now),
    projects: seedProjects(now),
    applications: seedApplications(now),
    achievements: [],
    readinessHistory: [],
    activities: seedActivities(now),
    chat: [],
    assessments: seedAssessments(now),
    interviews: [],
    settings: { reduceMotion: false, compactMode: false, showDemoData: true },
    lastChange: null,
    lastActiveAt: at,
  };
  const readiness = computeReadiness(base, now);
  const history = [
    ...seedHistory(readiness.total, now),
    toSnapshot(readiness, 'demo-readiness-current', at),
  ];
  const withHistory: CareerState = { ...base, readinessHistory: history };
  return {
    ...withHistory,
    achievements: evaluateAchievements(withHistory, readiness.total, at),
  };
}

/** Empty but valid state for a newly registered learner. */
export function createNewState(profile: Profile): CareerState {
  const readiness = computeReadiness({
    profile,
    roadmap: null,
    projects: [],
    applications: [],
    interviews: [],
  });
  return {
    version: 1,
    profile,
    roadmap: null,
    projects: [],
    applications: [],
    achievements: [],
    readinessHistory: [toSnapshot(readiness, `readiness-${profile.id}`, profile.createdAt)],
    activities: [],
    chat: [],
    assessments: [],
    interviews: [],
    settings: { reduceMotion: false, compactMode: false, showDemoData: true },
    lastChange: null,
    lastActiveAt: profile.createdAt,
  };
}

/** Profile scaffold used by registration and the onboarding form. */
export function createProfile(name: string, email: string, now: Date = new Date()): Profile {
  const at = now.toISOString();
  return {
    id: `user-${email.toLowerCase()}`,
    name,
    email,
    headline: '',
    education: 'btech',
    institution: '',
    year: 1,
    interests: [],
    goalCareerId: null,
    goalStatement: '',
    weeklyHours: 6,
    skills: [],
    onboardingComplete: false,
    tourComplete: false,
    createdAt: at,
    updatedAt: at,
  };
}
