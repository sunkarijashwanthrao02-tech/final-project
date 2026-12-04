import { describe, expect, it } from 'vitest';
import { createDemoState, createNewState, createProfile } from '@shared/data/demo';
import { getCareer } from '@shared/data/careers';
import { SKILLS } from '@shared/data/skills';
import { computeSkillGaps } from '@shared/engine/gaps';
import { computeNextBestAction } from '@shared/engine/next-action';
import {
  explainOpportunity,
  rankOpportunities,
  recommendRoles,
  scoreOpportunity,
} from '@shared/engine/ranking';
import {
  buildLearningPlan,
  estimateWeeks,
  topSkillNames,
  totalLearningHours,
} from '@shared/engine/learning';
import { careerStateSchema } from '@shared/schemas/state';

const NOW = new Date('2026-12-04T10:00:00Z');

describe('next best action branches', () => {
  const base = createDemoState(NOW);

  it('asks a learner without a goal to choose a direction', () => {
    const action = computeNextBestAction({
      ...base,
      profile: { ...base.profile, goalCareerId: null },
    });
    expect(action.id).toBe('choose-direction');
    expect(action.module).toBe('discover');
  });

  it('builds a roadmap when none exists', () => {
    expect(computeNextBestAction({ ...base, roadmap: null }).id).toBe('build-roadmap');
  });

  it('calibrates skills before assessments exist', () => {
    expect(computeNextBestAction({ ...base, assessments: [] }).id).toBe('calibrate-skills');
  });

  it('surfaces the next roadmap task first', () => {
    const action = computeNextBestAction(base);
    expect(action.id).toBe('next-task');
    expect(action.module).toBe('roadmap');
  });

  it('moves to projects, opportunities, interviews and the agent in order', () => {
    const finishedRoadmap = {
      ...base.roadmap!,
      milestones: base.roadmap!.milestones.map((milestone) => ({
        ...milestone,
        tasks: milestone.tasks.map((task) => ({ ...task, done: true })),
      })),
    };
    const noProjects = { ...base, roadmap: finishedRoadmap, projects: [] };
    expect(computeNextBestAction(noProjects).id).toBe('start-project');
    const noApplications = { ...base, roadmap: finishedRoadmap, applications: [] };
    expect(['first-opportunity', 'practice-interview', 'ask-agent']).toContain(
      computeNextBestAction(noApplications).id,
    );
    const noInterviews = { ...base, roadmap: finishedRoadmap, interviews: [] };
    expect(['first-opportunity', 'practice-interview', 'ask-agent']).toContain(
      computeNextBestAction(noInterviews).id,
    );
    const complete = {
      ...base,
      roadmap: finishedRoadmap,
      interviews: [
        {
          id: 'i1',
          role: 'ML intern',
          score: 70,
          answered: 5,
          total: 5,
          at: NOW.toISOString(),
          strengths: [],
          improvements: [],
        },
      ],
    };
    expect(computeNextBestAction(complete).id).toBe('ask-agent');
  });
});

describe('next best action readiness gates', () => {
  it('saves an opportunity at 45+ readiness and practises interviews at 60+', () => {
    const state = createDemoState(NOW);
    const finishedRoadmap = {
      ...state.roadmap!,
      milestones: state.roadmap!.milestones.map((milestone) => ({
        ...milestone,
        tasks: milestone.tasks.map((task) => ({ ...task, done: true })),
      })),
    };
    const strongProfile = {
      ...state.profile,
      skills: SKILLS.map((skill) => ({ ...skill, level: 5 as const, source: 'project' as const })),
    };
    const strong = { ...state, roadmap: finishedRoadmap, profile: strongProfile };
    expect(computeNextBestAction({ ...strong, applications: [], interviews: [] }).id).toBe(
      'first-opportunity',
    );
    expect(computeNextBestAction({ ...strong, interviews: [] }).id).toBe('practice-interview');
  });
});

describe('opportunity ranking', () => {
  const state = createDemoState(NOW);
  const career = getCareer(state.profile.goalCareerId);
  const gaps = computeSkillGaps(state.profile, career);

  it('explains why a goal-aligned opportunity matches', () => {
    const reasons = explainOpportunity(
      {
        id: 'o1',
        title: 'AI Hack',
        organizer: 'Demo',
        type: 'hackathon',
        description: '',
        careerIds: ['ai-engineer'],
        skillIds: ['prog-python', 'ml'],
        level: 'beginner',
        deadline: NOW.toISOString(),
        url: 'https://example.com',
        sourceLabel: 'demo',
      },
      state.profile,
      gaps,
    );
    expect(reasons[0]).toBe('Directly aligned with your goal');
    expect(reasons).toContain('Beginner-friendly for early-year students');
  });

  it('falls back to a neutral explanation', () => {
    const reasons = explainOpportunity(
      {
        id: 'o2',
        title: 'Open Day',
        organizer: 'Demo',
        type: 'event',
        description: '',
        careerIds: ['designer'],
        skillIds: [],
        level: 'advanced',
        deadline: NOW.toISOString(),
        url: 'https://example.com',
        sourceLabel: 'demo',
      },
      state.profile,
      gaps,
    );
    expect(reasons).toEqual(['A low-risk way to explore beyond your current plan']);
  });

  it('scores, ranks and filters opportunities', () => {
    const ranked = rankOpportunities(
      [
        {
          id: 'a',
          title: 'Aligned',
          organizer: 'X',
          type: 'hackathon',
          description: '',
          careerIds: ['ai-engineer'],
          skillIds: ['prog-python'],
          level: 'beginner',
          deadline: '2026-12-10T00:00:00Z',
          url: '',
          sourceLabel: 'demo',
        },
        {
          id: 'b',
          title: 'Unrelated',
          organizer: 'X',
          type: 'event',
          description: '',
          careerIds: ['designer'],
          skillIds: [],
          level: 'advanced',
          deadline: '2026-12-05T00:00:00Z',
          url: '',
          sourceLabel: 'demo',
        },
      ],
      state.profile,
      gaps,
    );
    expect(ranked[0]?.id).toBe('a');
    expect(ranked.every((item) => item.matchScore >= 0 && item.matchScore <= 100)).toBe(true);
    expect(scoreOpportunity(ranked[0]!, state.profile, gaps)).toBe(ranked[0]?.matchScore);
  });

  it('recommends roles best-match first and tolerates no career', () => {
    const roles = recommendRoles(state.profile, career);
    expect(roles.length).toBeGreaterThan(0);
    const scores = roles.map((role) => role.matchScore);
    expect([...scores].sort((a, b) => b - a)).toEqual(scores);
    expect(recommendRoles(state.profile, undefined)).toEqual([]);
  });
});

describe('learning summaries', () => {
  const state = createDemoState(NOW);
  const plan = buildLearningPlan(
    computeSkillGaps(state.profile, getCareer(state.profile.goalCareerId)),
  );

  it('totals hours and weeks', () => {
    expect(totalLearningHours(plan)).toBe(plan.reduce((sum, step) => sum + step.estimatedHours, 0));
    expect(estimateWeeks(plan, state.profile.weeklyHours)).toBe(
      Math.ceil(totalLearningHours(plan) / state.profile.weeklyHours),
    );
    expect(estimateWeeks(plan, 0)).toBe(0);
  });

  it('returns the first open skill names', () => {
    expect(
      topSkillNames(
        [{ skillId: 'ml', name: 'ML', current: 0, target: 3, gap: 3, weight: 1, priority: 1 }],
        3,
      ),
    ).toEqual(['Machine learning']);
  });
});

describe('state request schema', () => {
  it('accepts a real state and rejects oversized or invalid payloads', () => {
    const state = createDemoState(NOW);
    expect(careerStateSchema.safeParse(state).success).toBe(true);
    expect(careerStateSchema.safeParse({ version: 1 }).success).toBe(false);
    const huge = {
      ...state,
      chat: Array.from({ length: 200 }, (_, index) => ({
        id: `c${index}`,
        role: 'user',
        content: 'x'.repeat(500),
        at: NOW.toISOString(),
      })),
    };
    expect(careerStateSchema.safeParse(huge).success).toBe(false);
  });

  it('validates a fresh learner state too', () => {
    const state = createNewState(createProfile('New', 'new@example.com', NOW));
    expect(careerStateSchema.safeParse(state).success).toBe(true);
  });
});
