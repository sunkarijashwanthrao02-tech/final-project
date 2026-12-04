import type { InterviewQuestion } from '../data/interview';

export interface AnswerFeedback {
  readonly score: number;
  readonly strengths: readonly string[];
  readonly improvements: readonly string[];
}

const LENGTH_TARGET_WORDS = 45;
const MAX_LENGTH_POINTS = 40;
const MAX_KEYWORD_POINTS = 40;
const MAX_STRUCTURE_POINTS = 20;
const STRUCTURE_WORDS = ['because', 'so', 'then', 'first', 'result', 'learned'] as const;

const countWords = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

/** Scores a free-text answer on evidence length, question signals and structure. */
export function scoreAnswer(question: InterviewQuestion, answer: string): AnswerFeedback {
  const lower = answer.toLowerCase();
  const words = countWords(answer);
  const lengthPoints = Math.min(
    MAX_LENGTH_POINTS,
    (words / LENGTH_TARGET_WORDS) * MAX_LENGTH_POINTS,
  );
  const hits = question.keywords.filter((keyword) => lower.includes(keyword));
  const keywordPoints = (hits.length / Math.max(1, question.keywords.length)) * MAX_KEYWORD_POINTS;
  const structureHits = STRUCTURE_WORDS.filter((word) => lower.includes(word));
  const structurePoints = (structureHits.length / STRUCTURE_WORDS.length) * MAX_STRUCTURE_POINTS;
  const score = Math.round(lengthPoints + keywordPoints + structurePoints);
  return {
    score: Math.min(100, Math.max(0, score)),
    strengths: buildStrengths(words, hits),
    improvements: buildImprovements(words, hits, structureHits.length),
  };
}

function buildStrengths(words: number, hits: readonly string[]): string[] {
  const strengths: string[] = [];
  if (words >= LENGTH_TARGET_WORDS) {
    strengths.push('Enough detail to be understood');
  }
  if (hits.length > 0) {
    strengths.push(`Mentioned: ${hits.slice(0, 3).join(', ')}`);
  }
  if (strengths.length === 0) {
    strengths.push('You made a start — now add a concrete example');
  }
  return strengths;
}

function buildImprovements(
  words: number,
  hits: readonly string[],
  structureHits: number,
): string[] {
  const improvements: string[] = [];
  if (words < LENGTH_TARGET_WORDS) {
    improvements.push(`Add ${LENGTH_TARGET_WORDS - words} more words with a specific example`);
  }
  if (hits.length < 3) {
    improvements.push('Cover the situation, your action and the result');
  }
  if (structureHits < 3) {
    improvements.push('Use signposting: "because", "then", "as a result"');
  }
  return improvements;
}

/** Aggregates per-answer feedback into a session score. */
export function sessionScore(feedback: readonly AnswerFeedback[]): number {
  if (feedback.length === 0) {
    return 0;
  }
  return Math.round(feedback.reduce((sum, item) => sum + item.score, 0) / feedback.length);
}
