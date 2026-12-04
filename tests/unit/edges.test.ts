import { describe, expect, it } from 'vitest';
import { newId } from '@shared/engine/ids';
import { getSkillDefinition, skillName, SKILLS, SKILL_LEVEL_LABELS } from '@shared/data/skills';
import { resourcesFor } from '@shared/data/resources';
import { scoreAssessment } from '@shared/engine/assessment';
import { buildAssessment } from '@shared/data/assessment';
import { normalizePaths, enrichPaths } from '../../server/services/discover-paths';
import { createDemoState } from '@shared/data/demo';
import { dailyMissions } from '@shared/engine/missions';
import { suggestProjects } from '@shared/engine/projects';
import { getCareer } from '@shared/data/careers';
import { computeSkillGaps } from '@shared/engine/gaps';

const NOW = new Date('2026-12-04T10:00:00Z');

describe('ids and skills', () => {
  it('creates unique prefixed ids', () => {
    const first = newId('project');
    expect(first.startsWith('project_')).toBe(true);
    expect(first).not.toBe(newId('project'));
  });

  it('looks up skills with a readable fallback', () => {
    expect(getSkillDefinition('prog-python')?.name).toBeTruthy();
    expect(getSkillDefinition('unknown-skill')).toBeUndefined();
    expect(skillName('unknown-skill')).toBe('unknown-skill');
    expect(SKILL_LEVEL_LABELS[0]).toBeTruthy();
    expect(SKILLS.length).toBeGreaterThan(10);
  });

  it('returns resources or an empty list for unknown skills', () => {
    expect(resourcesFor('prog-python').length).toBeGreaterThan(0);
    expect(resourcesFor('nope')).toEqual([]);
  });
});

describe('assessment scoring', () => {
  const questions = buildAssessment('prog-python');

  it('clamps answers and handles an empty question set', () => {
    const allMax = scoreAssessment(
      questions,
      questions.map(() => 9),
    );
    expect(allMax.points).toBe(questions.length * 4);
    const clampedLow = scoreAssessment(
      questions,
      questions.map(() => -3),
    );
    expect(clampedLow.points).toBe(0);
    expect(clampedLow.level).toBe(0);
    const empty = scoreAssessment([], []);
    expect(empty.maxPoints).toBe(0);
    expect(empty.ratio).toBe(0);
  });
});

describe('discover path normalisation', () => {
  it('deduplicates and pads to exactly three known careers', () => {
    const paths = normalizePaths([
      { careerId: 'ai-engineer', reasons: ['x'], requiredSkills: [] },
      { careerId: 'ai-engineer', reasons: ['y'], requiredSkills: [] },
      { careerId: 'made-up', reasons: ['z'], requiredSkills: [] },
    ]);
    expect(paths).toHaveLength(3);
    expect(new Set(paths.map((path) => path.careerId)).size).toBe(3);
    expect(paths.some((path) => path.careerId === 'made-up')).toBe(true);
    expect(paths.filter((path) => path.careerId === 'ai-engineer')).toHaveLength(1);
  });

  it('enriches titles and summaries, with a fallback for unknown ids', () => {
    const enriched = enrichPaths([{ careerId: 'unknown-id', reasons: ['x'], requiredSkills: [] }]);
    expect(enriched[0]?.title).toBe('unknown-id');
    expect(enriched[0]?.summary).toBe('');
  });
});

describe('missions and projects edge cases', () => {
  it('handles a missing roadmap', () => {
    const state = { ...createDemoState(NOW), roadmap: null };
    const missions = dailyMissions(state, NOW);
    expect(missions[0]?.title).toBe('Review your roadmap');
    expect(missions[0]?.href).toBe('/discover');
  });

  it('scores a project idea with no skills and no strengths', () => {
    const state = createDemoState(NOW);
    const career = getCareer(state.profile.goalCareerId)!;
    const bare = {
      ...career,
      projectIdeas: [
        {
          id: 'bare',
          title: 'Bare idea',
          summary: 'Nothing yet',
          difficulty: 'advanced' as const,
          skillIds: [],
        },
      ],
    };
    const [idea] = suggestProjects(state.profile, bare, computeSkillGaps(state.profile, career));
    expect(idea?.reasons).toEqual([]);
    expect(idea?.matchScore).toBeGreaterThanOrEqual(0);
  });
});
