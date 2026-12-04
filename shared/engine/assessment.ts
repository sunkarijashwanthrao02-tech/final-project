import type { AssessmentQuestion } from '../data/assessment';
import type { SkillLevel } from '../types';
import { clampLevel } from './gaps';

export interface AssessmentResult {
  readonly points: number;
  readonly maxPoints: number;
  readonly ratio: number;
  readonly level: SkillLevel;
  readonly verdict: string;
}

const LEVEL_VERDICTS: readonly string[] = [
  'Start with the fundamentals — a guided intro will pay off quickly.',
  'You know the vocabulary. Turn it into practice with small exercises.',
  'Solid basics. Build one independent artefact to consolidate.',
  'Working knowledge. Push into trade-offs and real projects.',
  'Confident. Use it in interviews and help others to sharpen it.',
];

/**
 * Converts answer points into a level. The average of the five 0-4 answers maps
 * directly onto the 0-5 skill scale, which keeps the result explainable.
 */
export function scoreAssessment(
  questions: readonly AssessmentQuestion[],
  answers: readonly number[],
): AssessmentResult {
  const maxPoints = questions.length * 4;
  const points = answers.reduce((sum, answer) => sum + Math.max(0, Math.min(4, answer)), 0);
  const ratio = maxPoints === 0 ? 0 : points / maxPoints;
  const level = clampLevel(ratio * 5);
  return {
    points,
    maxPoints,
    ratio,
    level,
    verdict: LEVEL_VERDICTS[level] ?? LEVEL_VERDICTS[0] ?? '',
  };
}
