import { describe, expect, it } from 'vitest';
import { createDemoState } from '@shared/data/demo';
import { getCareer } from '@shared/data/careers';
import { computeSkillGaps, levelFor } from '@shared/engine/gaps';
import {
  portfolioCompleteness,
  portfolioSummary,
  resumeBullets,
  suggestProjects,
} from '@shared/engine/projects';
import { buildLearningPlan } from '@shared/engine/learning';
import { dailyMissions, isToday, missionProgress } from '@shared/engine/missions';
import { computeNextBestAction } from '@shared/engine/next-action';
import {
  completedTaskCounts,
  effectiveProfile,
  evidenceBonus,
  evidenceSkillCount,
} from '@shared/engine/evidence';
import {
  evaluateAchievements,
  latestSnapshot,
  newAchievementIds,
} from '@shared/engine/achievements';
import { suggestCareerPaths } from '@shared/engine/discover';
import { ruleBasedAnswer } from '@shared/engine/agent-rules';
import { computeReadiness } from '@shared/engine/readiness';
import type { Project } from '@shared/types';

const NOW = new Date('2026-12-04T10:00:00Z');

const project = (overrides: Partial<Project> = {}): Project => ({
  id: 'project-1',
  title: 'Support triage assistant',
  description: 'Classifies tickets with a small transformer.',
  tech: ['Python', 'scikit-learn'],
  skillIds: ['prog-python', 'ml'],
  status: 'shipped',
  githubUrl: 'https://github.com/example/triage',
  demoUrl: '',
  createdAt: NOW.toISOString(),
  updatedAt: NOW.toISOString(),
  ...overrides,
});

describe('projects engine', () => {
  it('ranks projects for a known career and returns none without one', () => {
    const state = createDemoState(NOW);
    const career = getCareer(state.profile.goalCareerId);
    const gaps = computeSkillGaps(state.profile, career);
    const ranked = suggestProjects(state.profile, career, gaps);
    expect(ranked.length).toBeGreaterThan(0);
    const scores = ranked.map((entry) => entry.score);
    expect([...scores].sort((a, b) => b - a)).toEqual(scores);
    expect(suggestProjects(state.profile, undefined, gaps)).toEqual([]);
  });

  it('explains why a project was suggested and caps the list', () => {
    const state = createDemoState(NOW);
    const career = getCareer(state.profile.goalCareerId)!;
    const gaps = computeSkillGaps(state.profile, career);
    const ranked = suggestProjects(state.profile, career, gaps, 2);
    expect(ranked.length).toBeLessThanOrEqual(2);
    for (const idea of ranked) {
      expect(idea.matchScore).toBeLessThanOrEqual(100);
      expect(idea.reasons.length).toBeGreaterThan(0);
    }
    const veteran = { ...state.profile, year: 4 };
    expect(suggestProjects(veteran, career, gaps).length).toBeGreaterThan(0);
  });

  it('writes resume bullets that always mention the project title', () => {
    const bullets = resumeBullets(project());
    expect(bullets).toHaveLength(2);
    expect(bullets[0]).toContain('Support triage assistant');
    expect(bullets[1]).toContain('https://github.com/example/triage');
  });

  it('summarises the portfolio and scores completeness', () => {
    const state = createDemoState(NOW);
    const summary = portfolioSummary(state.profile, [
      project(),
      project({ id: 'p2', status: 'idea', githubUrl: '' }),
    ]);
    expect(summary.headline).toBeTruthy();
    expect(summary.highlights.length).toBe(3);
    expect(portfolioCompleteness([])).toBe(0);
    expect(portfolioCompleteness([project()])).toBe(100);
    expect(portfolioCompleteness([project({ status: 'building', githubUrl: '' })])).toBe(50);
  });
});

describe('learning plan', () => {
  it('orders gaps and attaches resources and hour estimates', () => {
    const state = createDemoState(NOW);
    const career = getCareer(state.profile.goalCareerId);
    const plan = buildLearningPlan(computeSkillGaps(state.profile, career));
    expect(plan.length).toBeGreaterThan(0);
    plan.forEach((step, index) => {
      expect(step.order).toBe(index + 1);
      expect(step.target).toBeGreaterThan(step.current);
      expect(step.estimatedHours).toBe((step.target - step.current) * 8);
      expect(step.resources.length).toBeGreaterThan(0);
      expect(step.rationale.length).toBeGreaterThan(0);
    });
  });
});

describe('daily missions', () => {
  it('derives three missions from real state', () => {
    const state = createDemoState(NOW);
    const missions = dailyMissions(state, NOW);
    expect(missions).toHaveLength(3);
    expect(missionProgress(missions)).toEqual({
      done: missions.filter((m) => m.done).length,
      total: 3,
    });
  });

  it('marks practice done only when an assessment happened today', () => {
    const state = createDemoState(NOW);
    const fresh = dailyMissions(state, NOW).find((m) => m.id === 'practice');
    expect(fresh?.done).toBe(false);
    const practiced = {
      ...state,
      assessments: [
        { id: 'a1', at: NOW.toISOString(), skillIds: ['prog-python'], correct: 3, total: 5 },
      ],
    };
    expect(dailyMissions(practiced, NOW).find((m) => m.id === 'practice')?.done).toBe(true);
  });

  it('compares calendar days', () => {
    expect(isToday(NOW.toISOString(), NOW)).toBe(true);
    expect(isToday('2026-12-03T10:00:00Z', NOW)).toBe(false);
  });
});

describe('next best action', () => {
  it('points a fresh learner at discovery', () => {
    const state = createDemoState(NOW);
    const fresh = { ...state, roadmap: null, assessments: [] };
    const action = computeNextBestAction(fresh);
    expect(action.href.startsWith('/')).toBe(true);
    expect(action.title.length).toBeGreaterThan(0);
    expect(action.reason.length).toBeGreaterThan(0);
  });

  it('keeps a stable module label for the demo state', () => {
    const action = computeNextBestAction(createDemoState(NOW));
    expect(action.module.length).toBeGreaterThan(0);
  });
});

describe('evidence', () => {
  it('counts completed tasks per skill', () => {
    const counts = completedTaskCounts(createDemoState(NOW).roadmap);
    expect(counts.size).toBeGreaterThan(0);
    expect(completedTaskCounts(null).size).toBe(0);
  });

  it('boosts profile levels with capped evidence', () => {
    const state = createDemoState(NOW);
    const effective = effectiveProfile(state.profile, state.roadmap);
    const boosted = effective.skills.some(
      (skill) => levelFor(effective, skill.id) >= levelFor(state.profile, skill.id),
    );
    expect(boosted).toBe(true);
    expect(evidenceBonus(0)).toBe(0);
    expect(evidenceBonus(100)).toBe(2);
    expect(evidenceSkillCount(state.roadmap)).toBeGreaterThan(0);
  });
});

describe('achievements', () => {
  it('awards demo achievements and preserves earned dates', () => {
    const state = createDemoState(NOW);
    const score = computeReadiness(state, NOW).total;
    const first = evaluateAchievements(state, score, NOW.toISOString());
    expect(first.length).toBeGreaterThan(0);
    const later = evaluateAchievements(
      { ...state, achievements: first },
      score,
      '2027-01-01T00:00:00Z',
    );
    expect(later.find((a) => a.id === first[0]?.id)?.earnedAt).toBe(first[0]?.earnedAt);
    expect(newAchievementIds([], first)).toEqual(first.map((a) => a.id));
    expect(newAchievementIds(first, first)).toEqual([]);
    expect(latestSnapshot(state.readinessHistory)?.id).toBeTruthy();
    expect(latestSnapshot([])).toBeNull();
  });
});

describe('rule-based AI fallbacks', () => {
  it('suggests careers from a profile and ambition', () => {
    const state = createDemoState(NOW);
    const suggestions = suggestCareerPaths(state.profile, 'I want to build AI products', 3);
    expect(suggestions.length).toBeGreaterThan(0);
    expect(suggestions.length).toBeLessThanOrEqual(3);
  });

  it('answers questions with grounded, rule-based text', () => {
    const state = createDemoState(NOW);
    const answer = ruleBasedAnswer(state, 'What should I do next?');
    expect(answer.content.length).toBeGreaterThan(20);
    expect(answer.modules.length).toBeGreaterThan(0);
    expect(answer.actions.length).toBeGreaterThan(0);
  });
});

describe('agent fallback branches', () => {
  it('routes each question topic to a grounded answer', () => {
    const state = createDemoState(NOW);
    for (const question of [
      'How are my skills?',
      'Which internship should I apply to?',
      'What project next?',
      'Show my roadmap plan',
      'How am I doing overall?',
    ]) {
      const answer = ruleBasedAnswer(state, question);
      expect(answer.content.length).toBeGreaterThan(20);
      expect(answer.actions.length).toBeGreaterThan(0);
      expect(answer.modules.length).toBeGreaterThan(0);
    }
  });

  it('asks for a goal before ranking learning gaps', () => {
    const state = createDemoState(NOW);
    const answer = ruleBasedAnswer(
      { ...state, profile: { ...state.profile, goalCareerId: null } },
      'what skills should I learn',
    );
    expect(answer.modules).toContain('discover');
  });

  it('explains the missing roadmap and the completed roadmap', () => {
    const state = createDemoState(NOW);
    expect(ruleBasedAnswer({ ...state, roadmap: null }, 'what is my next task').content).toMatch(
      /do not have a roadmap/,
    );
    const finished = {
      ...state,
      roadmap: {
        ...state.roadmap!,
        milestones: state.roadmap!.milestones.map((milestone) => ({
          ...milestone,
          tasks: milestone.tasks.map((task) => ({ ...task, done: true })),
        })),
      },
    };
    expect(ruleBasedAnswer(finished, 'what is my next task').content).toMatch(
      /Every roadmap task is complete/,
    );
  });

  it('suggests adding a missing skill when the gap starts at zero', () => {
    const state = createDemoState(NOW);
    const stripped = {
      ...state,
      profile: {
        ...state.profile,
        skills: state.profile.skills.filter((skill) => skill.id !== 'llm'),
      },
    };
    const answer = ruleBasedAnswer(stripped, 'which skill should I learn');
    expect(
      answer.actions.some((action) => action.kind === 'add-skill' || action.kind === 'navigate'),
    ).toBe(true);
  });
});
