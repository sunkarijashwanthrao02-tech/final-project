import { z } from 'zod';
import { CAREER_IDS } from '../data/careers';

/** In-app destinations the agent may link to. Anything else is rejected. */
export const SAFE_HREFS = [
  '/dashboard',
  '/discover',
  '/roadmap',
  '/learn',
  '/build',
  '/opportunities',
  '/identity',
  '/jobs',
  '/agent',
  '/assessment',
  '/interview',
  '/profile',
] as const;

export const MODULE_KEYS = [
  'discover',
  'roadmap',
  'learn',
  'build',
  'opportunities',
  'identity',
  'jobs',
  'agent',
  'assessment',
  'interview',
  'dashboard',
  'profile',
] as const;

export const aiSkillSchema = z.object({
  name: z.string().trim().min(1).max(60),
  level: z.number().int().min(0).max(5),
});

export const discoverContextSchema = z.object({
  name: z.string().trim().min(1).max(60),
  education: z.string().trim().min(1).max(40),
  year: z.number().int().min(1).max(5),
  interests: z.array(z.string().trim().min(1).max(60)).max(12),
  skills: z.array(aiSkillSchema).max(30),
  ambition: z.string().trim().min(3).max(400),
});

export const discoverRequestSchema = z.object({ context: discoverContextSchema }).strict();

export const discoverPathSchema = z.object({
  careerId: z.enum(CAREER_IDS as [string, ...string[]]),
  reasons: z.array(z.string().trim().min(3).max(240)).min(1).max(3),
  requiredSkills: z
    .array(
      z.object({ name: z.string().trim().min(1).max(60), target: z.number().int().min(1).max(5) }),
    )
    .max(10),
});

export const discoverResponseSchema = z.object({
  paths: z.array(discoverPathSchema).length(3),
});

export const agentContextSchema = z.object({
  name: z.string().trim().min(1).max(60),
  education: z.string().trim().min(1).max(40),
  year: z.number().int().min(1).max(5),
  goal: z.string().trim().max(80),
  readiness: z.number().min(0).max(100),
  readinessLabel: z.string().max(40),
  gaps: z
    .array(
      z.object({
        name: z.string().max(60),
        current: z.number().int().min(0).max(5),
        target: z.number().int().min(1).max(5),
      }),
    )
    .max(10),
  nextAction: z.string().max(200),
  roadmapProgress: z.number().min(0).max(100),
  projects: z.array(z.string().max(120)).max(10),
  applications: z.number().int().min(0).max(500),
  modules: z.array(z.string().max(40)).max(12),
});

export const agentRequestSchema = z.object({
  question: z.string().trim().min(3).max(600),
  context: agentContextSchema,
});

export const agentActionSchema = z.object({
  label: z.string().trim().min(2).max(60),
  href: z.enum(SAFE_HREFS),
});

export const agentResponseSchema = z.object({
  answer: z.string().trim().min(1).max(2000),
  modules: z.array(z.enum(MODULE_KEYS)).min(1).max(5),
  actions: z.array(agentActionSchema).max(3),
});

export const errorResponseSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    requestId: z.string().optional(),
  }),
});

export type DiscoverContext = z.infer<typeof discoverContextSchema>;
export type DiscoverPath = z.infer<typeof discoverPathSchema>;
export type DiscoverResponse = z.infer<typeof discoverResponseSchema>;
export type AgentContext = z.infer<typeof agentContextSchema>;
export type AgentResponse = z.infer<typeof agentResponseSchema>;
