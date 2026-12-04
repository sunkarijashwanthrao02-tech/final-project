import { describe, expect, it } from 'vitest';
import { createDemoState } from '@shared/data/demo';
import { buildAssessment } from '@shared/data/assessment';
import { interviewQuestionsFor } from '@shared/data/interview';
import { scoreAssessment } from '@shared/engine/assessment';
import { scoreAnswer, sessionScore } from '@shared/engine/interview';
import { ruleBasedAnswer } from '@shared/engine/agent-rules';

const NOW = new Date('2026-12-04T10:00:00Z');

describe('skill assessment', () => {
  it('builds five questions with four weighted options each', () => {
    const questions = buildAssessment('prog-python');
    expect(questions).toHaveLength(5);
    for (const question of questions) {
      expect(question.id.startsWith('prog-python-')).toBe(true);
      expect(question.options.length).toBeGreaterThanOrEqual(4);
      expect(question.prompt.toLowerCase()).toContain('python');
    }
  });

  it('maps perfect answers to level 4 and empty answers to level 0', () => {
    const questions = buildAssessment('sql');
    const best = scoreAssessment(
      questions,
      questions.map((question) => Math.max(...question.options.map((option) => option.points))),
    );
    const worst = scoreAssessment(
      questions,
      questions.map(() => 0),
    );
    expect(best.level).toBeGreaterThanOrEqual(4);
    expect(worst.level).toBe(0);
    expect(best.points).toBeGreaterThan(worst.points);
    expect(best.maxPoints).toBe(worst.maxPoints);
    expect(best.verdict.length).toBeGreaterThan(10);
  });

  it('is monotonic: more points never lowers the level', () => {
    const questions = buildAssessment('dsa');
    const low = scoreAssessment(questions, [0, 1, 0, 1, 0]);
    const high = scoreAssessment(questions, [3, 3, 4, 3, 4]);
    expect(high.level).toBeGreaterThanOrEqual(low.level);
  });
});

describe('interview practice', () => {
  const questions = interviewQuestionsFor('Machine Learning Intern');

  it('builds five questions starting with the introduction and role question', () => {
    expect(questions).toHaveLength(5);
    expect(questions[0]?.id).toBe('intro');
    expect(questions[1]?.prompt).toContain('Machine Learning Intern');
  });

  it('rewards specific, structured answers over empty ones', () => {
    const question = questions[2];
    if (!question) {
      throw new Error('question missing');
    }
    const strong = scoreAnswer(
      question,
      'First I built the pipeline because the data was messy. Then I tested each step and as a result the result improved by 20%. I learned to measure before optimising.',
    );
    const weak = scoreAnswer(question, 'I do not know.');
    expect(strong.score).toBeGreaterThan(weak.score);
    expect(strong.strengths.length).toBeGreaterThan(0);
    expect(weak.improvements.length).toBeGreaterThan(0);
    expect(strong.score).toBeLessThanOrEqual(100);
  });

  it('always offers at least one strength and lists every missing improvement', () => {
    const question = questions[0];
    if (!question) {
      throw new Error('question missing');
    }
    const empty = scoreAnswer(question, '');
    expect(empty.strengths).toEqual(['You made a start — now add a concrete example']);
    expect(empty.improvements.length).toBe(3);
    const padded = scoreAnswer(
      question,
      `${'word '.repeat(120)}because then as a result ${question.keywords.join(' ')}`,
    );
    expect(padded.score).toBeGreaterThanOrEqual(empty.score);
    expect(padded.strengths.some((strength) => strength.startsWith('Mentioned'))).toBe(true);
    expect(padded.improvements).toEqual([]);
  });

  it('averages session scores and handles empty sessions', () => {
    expect(sessionScore([])).toBe(0);
    expect(
      sessionScore([
        { score: 40, strengths: [], improvements: [] },
        { score: 80, strengths: [], improvements: [] },
      ]),
    ).toBe(60);
  });
});

describe('rule-based agent fallback', () => {
  it('answers skill questions with skill modules and a next action', () => {
    const state = createDemoState(NOW);
    const answer = ruleBasedAnswer(state, 'Which skill gap should I work on first?');
    expect(answer.content.length).toBeGreaterThan(30);
    expect(answer.modules.length).toBeGreaterThan(0);
    expect(answer.modules).toContain('learn');
  });

  it('answers job questions using the application tracker', () => {
    const state = createDemoState(NOW);
    const answer = ruleBasedAnswer(state, 'How do I get an internship?');
    expect(answer.modules).toContain('jobs');
    expect(answer.actions.some((action) => action.href === '/jobs')).toBe(true);
  });

  it('always returns an answer, even for off-topic questions', () => {
    const state = createDemoState(NOW);
    const answer = ruleBasedAnswer(state, 'Tell me a joke about bananas');
    expect(answer.content.length).toBeGreaterThan(20);
    expect(answer.modules.length).toBeGreaterThan(0);
  });
});
