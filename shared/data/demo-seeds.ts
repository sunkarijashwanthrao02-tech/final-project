import type { ActivityEntry, Application, AssessmentAttempt, Project } from '../types';

const DAY_MS = 86_400_000;

/** ISO timestamp a number of days before `now`, used for believable demo history. */
export const isoDaysAgo = (now: Date, days: number): string =>
  new Date(now.getTime() - days * DAY_MS).toISOString();

/** Two in-progress portfolio projects for the demo student. */
export const seedProjects = (now: Date): Project[] => [
  {
    id: 'demo-project-1',
    title: 'Campus study-notes bot',
    description: 'A small chatbot that answers questions from uploaded class notes with citations.',
    tech: ['Python', 'Gemini API', 'React'],
    githubUrl: 'https://github.com/demo/study-notes-bot',
    status: 'building',
    skillIds: ['prog-python', 'llm', 'react'],
    createdAt: isoDaysAgo(now, 8),
    updatedAt: isoDaysAgo(now, 2),
  },
  {
    id: 'demo-project-2',
    title: 'Prompt evaluation harness',
    description: 'Scores prompt variants on a labelled set and charts accuracy against cost.',
    tech: ['Python', 'Pandas'],
    githubUrl: '',
    status: 'idea',
    skillIds: ['llm', 'stats'],
    createdAt: isoDaysAgo(now, 5),
    updatedAt: isoDaysAgo(now, 5),
  },
];

/** Application tracker entries at different stages. */
export const seedApplications = (now: Date): Application[] => [
  {
    id: 'demo-app-1',
    role: 'Machine Learning Intern',
    company: 'TechNova Labs',
    link: 'https://example.com/careers/ml-intern',
    stage: 'applied',
    appliedAt: isoDaysAgo(now, 3),
    notes: 'Referred by senior. Interview prep scheduled.',
    skillIds: ['prog-python', 'ml'],
  },
  {
    id: 'demo-app-2',
    role: 'AI Research Intern',
    company: 'Campus AI Lab',
    link: '',
    stage: 'saved',
    appliedAt: isoDaysAgo(now, 1),
    notes: 'Needs a stronger PyTorch project first.',
    skillIds: ['ml', 'deep-learning'],
  },
];

/** Recent activity feed entries. */
export const seedActivities = (now: Date): ActivityEntry[] => [
  {
    id: 'demo-activity-1',
    at: isoDaysAgo(now, 1),
    module: 'roadmap',
    message: 'Completed: Build working knowledge of Python',
  },
  {
    id: 'demo-activity-2',
    at: isoDaysAgo(now, 3),
    module: 'jobs',
    message: 'Saved Machine Learning Intern at TechNova Labs',
  },
];

/** One earlier skill check so the assessment history is not empty. */
export const seedAssessments = (now: Date): AssessmentAttempt[] => [
  {
    id: 'demo-assessment-1',
    at: isoDaysAgo(now, 6),
    skillIds: ['prog-python'],
    correct: 10,
    total: 20,
  },
];
