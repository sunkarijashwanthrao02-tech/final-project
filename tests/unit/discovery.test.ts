import { describe, expect, it } from 'vitest';
import { createDemoState, createNewState, createProfile } from '@shared/data/demo';
import { getCareer } from '@shared/data/careers';
import { OPPORTUNITIES } from '@shared/data/opportunities';
import { suggestCareerPaths } from '@shared/engine/discover';
import { computeSkillGaps } from '@shared/engine/gaps';
import { computeNextBestAction } from '@shared/engine/next-action';
import { rankOpportunities, scoreOpportunity } from '@shared/engine/ranking';

const NOW = new Date('2026-12-04T10:00:00Z');

describe('discover suggestions', () => {
  it('returns three distinct, explainable paths sorted by match', () => {
    const state = createDemoState(NOW);
    const suggestions = suggestCareerPaths(
      state.profile,
      'Become an AI engineer who ships LLM products',
    );
    expect(suggestions).toHaveLength(3);
    expect(new Set(suggestions.map((item) => item.careerId)).size).toBe(3);
    expect(suggestions[0]?.matchScore).toBeGreaterThanOrEqual(suggestions[1]?.matchScore ?? 0);
    for (const suggestion of suggestions) {
      expect(suggestion.reasons.length).toBeGreaterThan(0);
      expect(suggestion.requiredSkills.length).toBeGreaterThan(0);
      expect(suggestion.matchScore).toBeGreaterThanOrEqual(0);
      expect(suggestion.matchScore).toBeLessThanOrEqual(100);
    }
  });

  it('puts AI engineering first for an AI-focused ambition', () => {
    const state = createDemoState(NOW);
    const suggestions = suggestCareerPaths(
      state.profile,
      'I want to build machine learning and LLM products',
    );
    expect(suggestions[0]?.careerId).toBe('ai-engineer');
  });

  it('respects the limit argument', () => {
    const state = createDemoState(NOW);
    expect(suggestCareerPaths(state.profile, 'anything at all', 1)).toHaveLength(1);
  });
});

describe('opportunity ranking', () => {
  it('ranks demo opportunities for the demo student with scores and reasons', () => {
    const state = createDemoState(NOW);
    const gaps = computeSkillGaps(state.profile, getCareer(state.profile.goalCareerId));
    const ranked = rankOpportunities(OPPORTUNITIES, state.profile, gaps);
    expect(ranked.length).toBeGreaterThan(0);
    for (const opportunity of ranked) {
      expect(opportunity.matchScore).toBeGreaterThanOrEqual(30);
      expect(opportunity.reasons.length).toBeGreaterThan(0);
    }
    expect(ranked[0]?.matchScore).toBeGreaterThanOrEqual(ranked.at(-1)?.matchScore ?? 0);
  });

  it('scores an irrelevant opportunity lower than a goal-matched one', () => {
    const state = createDemoState(NOW);
    const gaps = computeSkillGaps(state.profile, getCareer(state.profile.goalCareerId));
    const ai = OPPORTUNITIES.find((item) => item.careerIds.includes('ai-engineer'));
    const unrelated = OPPORTUNITIES.find((item) => !item.careerIds.includes('ai-engineer'));
    if (!ai || !unrelated) {
      throw new Error('demo opportunities missing');
    }
    expect(scoreOpportunity(ai, state.profile, gaps)).toBeGreaterThanOrEqual(
      scoreOpportunity(unrelated, state.profile, gaps),
    );
  });
});

describe('next best action', () => {
  it('asks for a direction when no goal is set', () => {
    const state = createNewState(createProfile('New', 'new@example.com', NOW));
    expect(computeNextBestAction(state).id).toBe('choose-direction');
  });

  it('asks to calibrate skills before planning tasks', () => {
    const state = createDemoState(NOW);
    const action = computeNextBestAction({ ...state, assessments: [], roadmap: state.roadmap });
    expect(action.id).toBe('calibrate-skills');
  });

  it('points at the next open task once calibration exists', () => {
    const state = createDemoState(NOW);
    const action = computeNextBestAction(state);
    expect(action.id).toBe('next-task');
    expect(action.href).toBe('/roadmap');
    expect(action.reason).toContain('week');
  });

  it('always returns a valid in-app href', () => {
    const state = createDemoState(NOW);
    const action = computeNextBestAction({ ...state, roadmap: null });
    expect(action.href.startsWith('/')).toBe(true);
    expect(action.cta.length).toBeGreaterThan(0);
  });
});
