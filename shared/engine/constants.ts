/** Tunable constants for the Career Intelligence Engine. No magic numbers elsewhere. */

export const READINESS_WEIGHTS = {
  skills: 0.4,
  roadmap: 0.25,
  portfolio: 0.15,
  market: 0.1,
  consistency: 0.1,
} as const;

export const MARKET_WEIGHTS = {
  applications: 0.4,
  interview: 0.3,
  identity: 0.3,
} as const;

export const MAX_SKILL_LEVEL = 5;

export const READINESS_LABELS = [
  { min: 90, label: 'Interview-ready' },
  { min: 75, label: 'Job-ready track' },
  { min: 55, label: 'Gaining momentum' },
  { min: 30, label: 'Building foundations' },
  { min: 0, label: 'Exploring' },
] as const;

export const PRIORITY_THRESHOLDS = {
  critical: 3,
  high: 1.8,
  medium: 0.8,
} as const;

export const MOMENTUM_WINDOW_DAYS = 7;
export const MOMENTUM_TARGET_TASKS = 3;

export const PORTFOLIO_TARGET_PROJECTS = 3;
export const PROJECT_WEIGHTS = { shipped: 1, building: 0.6, idea: 0.2 } as const;

export const APPLICATION_TARGET = 5;
export const INTERVIEW_TARGET = 2;
export const IDENTITY_CHECKS = 4;

export const MAX_ACTIVITY_ENTRIES = 40;
export const MAX_CHAT_MESSAGES = 50;
export const MAX_READINESS_HISTORY = 30;
export const MAX_APPLICATIONS = 100;
export const MAX_PROJECTS = 50;

export const MIN_OPPORTUNITY_MATCH = 30;
export const MAX_RECOMMENDATIONS = 6;
