import { describe, expect, it } from 'vitest';
import { createDemoState, createNewState, createProfile } from '@shared/data/demo';
import {
  computeReadiness,
  consistencyScore,
  portfolioScore,
  readinessLabel,
  roadmapProgress,
  toSnapshot,
} from '@shared/engine/readiness';
import { PORTFOLIO_TARGET_PROJECTS, READINESS_WEIGHTS } from '@shared/engine/constants';
import { computeSkillGaps, levelFor, summarizeGaps } from '@shared/engine/gaps';
import { getCareer } from '@shared/data/careers';

const NOW = new Date('2026-12-04T10:00:00Z');

describe('readiness', () => {
  it('keeps every factor and the total inside 0-100', () => {
    const state = createDemoState(NOW);
    const readiness = computeReadiness(state, NOW);
    for (const value of [
      readiness.skills,
      readiness.roadmap,
      readiness.portfolio,
      readiness.market,
      readiness.consistency,
      readiness.total,
    ]) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(100);
    }
  });

  it('uses the documented weights (40/25/15/10/10)', () => {
    expect(READINESS_WEIGHTS).toEqual({
      skills: 0.4,
      roadmap: 0.25,
      portfolio: 0.15,
      market: 0.1,
      consistency: 0.1,
    });
  });

  it('gives a fresh learner a low but valid baseline', () => {
    const profile = createProfile('New Learner', 'new@example.com', NOW);
    const state = createNewState(profile);
    const readiness = computeReadiness(state, NOW);
    expect(readiness.total).toBeLessThan(30);
    expect(readiness.label).toBe(readinessLabel(readiness.total));
  });

  it('produces deterministic snapshots with an id and ISO timestamp', () => {
    const state = createDemoState(NOW);
    const readiness = computeReadiness(state, NOW);
    const snapshot = toSnapshot(readiness, 'snap-1', NOW.toISOString());
    expect(snapshot).toMatchObject({ id: 'snap-1', at: NOW.toISOString(), score: readiness.total });
    expect(toSnapshot(readiness, 'snap-1', NOW.toISOString())).toEqual(snapshot);
  });

  it('maps scores to human labels at the boundaries', () => {
    expect(readinessLabel(0)).toBeTruthy();
    expect(readinessLabel(100)).toBeTruthy();
    expect(readinessLabel(55)).not.toBe(readinessLabel(5));
  });
});

describe('skill gaps', () => {
  it('returns gaps only for skills below target and sorts by impact', () => {
    const state = createDemoState(NOW);
    const career = getCareer(state.profile.goalCareerId);
    const gaps = computeSkillGaps(state.profile, career);
    expect(gaps.length).toBeGreaterThan(0);
    for (const gap of gaps) {
      expect(gap.gap).toBeGreaterThanOrEqual(0);
      expect(gap.current).toBeLessThanOrEqual(gap.target);
    }
    const sorted = [...gaps].sort((a, b) => b.weight * b.gap - a.weight * a.gap);
    expect(gaps.map((gap) => gap.skillId)).toEqual(sorted.map((gap) => gap.skillId));
    expect(gaps.some((gap) => gap.gap > 0)).toBe(true);
  });

  it('treats unknown skills as level 0', () => {
    const state = createDemoState(NOW);
    expect(levelFor(state.profile, 'not-a-skill')).toBe(0);
  });

  it('summarises coverage consistently', () => {
    const state = createDemoState(NOW);
    const gaps = computeSkillGaps(state.profile, getCareer(state.profile.goalCareerId));
    const summary = summarizeGaps(gaps);
    expect(summary.openCount).toBe(gaps.filter((gap) => gap.gap > 0).length);
    expect(summary.closedPercent).toBeGreaterThanOrEqual(0);
    expect(summary.closedPercent).toBeLessThanOrEqual(100);
  });

  it('handles a missing career without throwing', () => {
    const state = createDemoState(NOW);
    expect(computeSkillGaps(state.profile, undefined)).toEqual([]);
  });
});

describe('readiness sub-scores', () => {
  it('handles empty roadmaps and projects', () => {
    expect(roadmapProgress(null)).toBe(0);
    expect(roadmapProgress({ careerId: 'x', generatedAt: NOW.toISOString(), milestones: [] })).toBe(
      0,
    );
    expect(portfolioScore([])).toBe(0);
    expect(
      portfolioScore([
        {
          id: 'p',
          title: 't',
          description: '',
          tech: [],
          githubUrl: '',
          status: 'shipped',
          skillIds: [],
          createdAt: NOW.toISOString(),
          updatedAt: NOW.toISOString(),
        },
      ]),
    ).toBe(Math.round((1 / PORTFOLIO_TARGET_PROJECTS) * 100));
    expect(consistencyScore(null, NOW)).toBe(0);
  });

  it('labels every readiness band', () => {
    expect(readinessLabel(0)).toBeTruthy();
    expect(readinessLabel(100)).toBeTruthy();
    expect(readinessLabel(55)).toBeTruthy();
  });
});
