import { CAREER_PATHS, type CareerPath } from '../data/careers';
import { skillName } from '../data/skills';
import type { Profile } from '../types';
import { levelFor } from './gaps';

export interface CareerSuggestion {
  readonly careerId: string;
  readonly title: string;
  readonly tagline: string;
  readonly summary: string;
  readonly matchScore: number;
  readonly reasons: readonly string[];
  readonly requiredSkills: readonly { readonly name: string; readonly target: number }[];
}

const KEYWORDS: Readonly<Record<string, readonly string[]>> = {
  'ai-engineer': ['ai', 'machine learning', 'ml', 'deep learning', 'llm', 'neural', 'data science'],
  'data-scientist': ['data', 'analytics', 'statistics', 'insight', 'research'],
  'full-stack-developer': ['app', 'web', 'software', 'full stack', 'product', 'startup'],
  'cloud-devops-engineer': ['cloud', 'devops', 'infrastructure', 'sre', 'platform', 'automation'],
  'cybersecurity-analyst': ['security', 'cyber', 'hacking', 'threat', 'defence', 'soc'],
  'product-manager': ['product', 'strategy', 'leadership', 'business', 'management'],
  'ux-designer': ['design', 'ux', 'ui', 'user', 'creative', 'figma'],
  'business-analyst': ['business', 'consulting', 'process', 'operations', 'finance'],
};

const keywordHits = (text: string, careerId: string): number => {
  const lower = text.toLowerCase();
  return (KEYWORDS[careerId] ?? []).filter((keyword) => lower.includes(keyword)).length;
};

const scoreCareer = (career: CareerPath, profile: Profile, ambition: string): number => {
  const interestOverlap = career.interests.filter((interest) =>
    profile.interests.includes(interest),
  ).length;
  const strongSkills = career.requiredSkills.filter(
    (requirement) => levelFor(profile, requirement.skillId) >= 2,
  ).length;
  const hits = keywordHits(ambition, career.id);
  const interestPoints = 45;
  const skillPoints = 30;
  const ambitionCap = 20;
  const ambitionPerHit = 7;
  const yearBoost = profile.year >= 3 ? 5 : 0;
  return (
    (interestOverlap / Math.max(1, career.interests.length)) * interestPoints +
    (strongSkills / Math.max(1, career.requiredSkills.length)) * skillPoints +
    Math.min(ambitionCap, hits * ambitionPerHit) +
    yearBoost
  );
};

const reasonsFor = (career: CareerPath, profile: Profile, ambition: string): string[] => {
  const reasons: string[] = [];
  const interests = career.interests.filter((interest) => profile.interests.includes(interest));
  if (interests.length > 0) {
    reasons.push(`Matches your interest in ${interests.slice(0, 2).join(' and ')}`);
  }
  const strengths = career.requiredSkills
    .filter((requirement) => levelFor(profile, requirement.skillId) >= 2)
    .map((requirement) => skillName(requirement.skillId));
  if (strengths.length > 0) {
    reasons.push(`Builds on ${strengths.slice(0, 2).join(' and ')}, which you already know`);
  }
  if (keywordHits(ambition, career.id) > 0) {
    reasons.push('Your stated ambition mentions this field');
  }
  reasons.push(`${career.requiredSkills.length} core skills mapped with a 24-week plan`);
  return reasons.slice(0, 3);
};

/** Deterministic top-three career suggestions from interests, skills and ambition text. */
export function suggestCareerPaths(
  profile: Profile,
  ambition: string,
  limit = 3,
): CareerSuggestion[] {
  return CAREER_PATHS.map((career) => ({
    careerId: career.id,
    title: career.title,
    tagline: career.tagline,
    summary: career.summary,
    matchScore: Math.round(Math.min(100, scoreCareer(career, profile, ambition))),
    reasons: reasonsFor(career, profile, ambition),
    requiredSkills: career.requiredSkills.map((requirement) => ({
      name: skillName(requirement.skillId),
      target: requirement.target,
    })),
  }))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);
}
