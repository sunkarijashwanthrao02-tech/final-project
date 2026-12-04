import { z } from 'zod';

const isoDate = z.string().datetime();
const skillLevel = z.number().int().min(0).max(5);
const id = z.string().min(1).max(120);

export const skillSchema = z.object({
  id,
  name: z.string().min(1).max(80),
  level: skillLevel,
  source: z.enum(['self', 'assessment', 'project', 'verified']),
  updatedAt: isoDate,
});

export const profileSchema = z.object({
  id,
  name: z.string().min(1).max(80),
  email: z.string().email().max(160),
  headline: z.string().max(160),
  education: z.enum(['high-school', 'btech', 'bsc', 'bca', 'mtech', 'mba', 'other']),
  institution: z.string().max(120),
  year: z.number().int().min(1).max(5),
  interests: z.array(z.string().max(60)).max(12),
  goalCareerId: z.string().max(60).nullable(),
  goalStatement: z.string().max(200),
  weeklyHours: z.number().int().min(1).max(60),
  skills: z.array(skillSchema).max(60),
  onboardingComplete: z.boolean(),
  tourComplete: z.boolean(),
  createdAt: isoDate,
  updatedAt: isoDate,
});

export const taskSchema = z.object({
  id,
  title: z.string().min(1).max(160),
  detail: z.string().max(600),
  skillIds: z.array(z.string().max(60)).max(12),
  week: z.number().int().min(1).max(52),
  horizon: z.enum(['short', 'medium', 'long']),
  done: z.boolean(),
  completedAt: isoDate.nullable(),
});

export const milestoneSchema = z.object({
  id,
  title: z.string().min(1).max(160),
  description: z.string().max(600),
  horizon: z.enum(['short', 'medium', 'long']),
  skillIds: z.array(z.string().max(60)).max(12),
  tasks: z.array(taskSchema).max(30),
  done: z.boolean(),
  completedAt: isoDate.nullable(),
});

export const roadmapSchema = z.object({
  careerId: z.string().max(60),
  generatedAt: isoDate,
  milestones: z.array(milestoneSchema).max(20),
});

export const projectSchema = z.object({
  id,
  title: z.string().min(1).max(120),
  description: z.string().max(1200),
  tech: z.array(z.string().max(40)).max(20),
  githubUrl: z.string().max(300),
  status: z.enum(['idea', 'building', 'shipped']),
  skillIds: z.array(z.string().max(60)).max(20),
  createdAt: isoDate,
  updatedAt: isoDate,
});

export const applicationSchema = z.object({
  id,
  role: z.string().min(1).max(120),
  company: z.string().min(1).max(120),
  link: z.string().max(300),
  stage: z.enum(['saved', 'applied', 'interviewing', 'offer', 'rejected', 'withdrawn']),
  appliedAt: isoDate,
  notes: z.string().max(1000),
  skillIds: z.array(z.string().max(60)).max(20),
});

export const achievementSchema = z.object({
  id,
  title: z.string().max(80),
  description: z.string().max(200),
  earnedAt: isoDate,
  icon: z.enum(['flag', 'sparkles', 'target', 'rocket', 'trophy', 'compass']),
});

export const snapshotSchema = z.object({
  id,
  at: isoDate,
  score: z.number().min(0).max(100),
  skills: z.number().min(0).max(100),
  roadmap: z.number().min(0).max(100),
  portfolio: z.number().min(0).max(100),
  market: z.number().min(0).max(100),
  consistency: z.number().min(0).max(100),
  label: z.string().max(40),
});

export const activitySchema = z.object({
  id,
  at: isoDate,
  module: z.string().max(40),
  message: z.string().max(300),
});

export const changeEntrySchema = z.object({
  id,
  module: z.string().max(40),
  message: z.string().max(300),
  kind: z.enum(['progress', 'skill', 'readiness', 'content', 'info']),
});

export const changeNoticeSchema = z.object({
  at: isoDate,
  title: z.string().max(120),
  entries: z.array(changeEntrySchema).max(20),
});

export const chatMessageSchema = z.object({
  id,
  role: z.enum(['user', 'assistant']),
  content: z.string().max(4000),
  createdAt: isoDate,
  modules: z.array(z.string().max(40)).max(12),
  source: z.enum(['gemini', 'rules']),
});

export const assessmentSchema = z.object({
  id,
  at: isoDate,
  skillIds: z.array(z.string().max(60)).max(10),
  correct: z.number().int().min(0).max(100),
  total: z.number().int().min(0).max(100),
});

export const interviewSchema = z.object({
  id,
  at: isoDate,
  role: z.string().max(120),
  score: z.number().min(0).max(100),
  answered: z.number().int().min(0).max(20),
  total: z.number().int().min(1).max(20),
});

export const settingsSchema = z.object({
  reduceMotion: z.boolean(),
  compactMode: z.boolean(),
  showDemoData: z.boolean(),
});

export const careerStateSchema = z.object({
  version: z.literal(1),
  profile: profileSchema,
  roadmap: roadmapSchema.nullable(),
  projects: z.array(projectSchema).max(50),
  applications: z.array(applicationSchema).max(100),
  achievements: z.array(achievementSchema).max(50),
  readinessHistory: z.array(snapshotSchema).max(60),
  activities: z.array(activitySchema).max(60),
  chat: z.array(chatMessageSchema).max(60),
  assessments: z.array(assessmentSchema).max(100),
  interviews: z.array(interviewSchema).max(100),
  settings: settingsSchema,
  lastChange: changeNoticeSchema.nullable(),
  lastActiveAt: isoDate,
});
