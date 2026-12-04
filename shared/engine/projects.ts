import type { CareerPath, ProjectIdea } from '../data/careers';
import { skillName } from '../data/skills';
import type { Profile, Project } from '../types';
import { levelFor, type SkillGap } from './gaps';

export interface MatchedProjectIdea extends ProjectIdea {
  readonly matchScore: number;
  readonly reasons: readonly string[];
}

const DIFFICULTY_POINTS = { starter: 10, intermediate: 6, advanced: 2 } as const;
const DEFAULT_PROJECT_LIMIT = 6;
const GAP_COVERAGE_POINTS = 50;
const STRENGTH_POINTS = 30;

/** Suggests projects that use existing strengths and close open gaps. */
export function suggestProjects(
  profile: Profile,
  career: CareerPath | undefined,
  gaps: readonly SkillGap[],
  limit = DEFAULT_PROJECT_LIMIT,
): MatchedProjectIdea[] {
  if (!career) {
    return [];
  }
  return career.projectIdeas
    .map((idea) => {
      const gapCoverage = idea.skillIds.filter((skillId) =>
        gaps.some((gap) => gap.skillId === skillId && gap.gap > 0),
      ).length;
      const strengths = idea.skillIds.filter((skillId) => levelFor(profile, skillId) >= 2).length;
      const score = Math.round(
        (gapCoverage / Math.max(1, idea.skillIds.length)) * GAP_COVERAGE_POINTS +
          (strengths / Math.max(1, idea.skillIds.length)) * STRENGTH_POINTS +
          DIFFICULTY_POINTS[idea.difficulty] +
          (profile.year <= 2 ? 5 : 0),
      );
      const reasons: string[] = [];
      if (gapCoverage > 0) {
        reasons.push(`Closes ${gapCoverage} open gap${gapCoverage === 1 ? '' : 's'}`);
      }
      if (strengths > 0) {
        reasons.push(`Uses ${strengths} skill${strengths === 1 ? '' : 's'} you already have`);
      }
      return { ...idea, matchScore: Math.min(100, score), reasons };
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);
}

const ACTION_BY_STATUS = {
  shipped: 'Shipped',
  building: 'Building',
  idea: 'Designed',
} as const;

/** A resume-ready bullet built only from what the learner recorded. */
export function resumeBullets(project: Project): string[] {
  const tech = project.tech.length > 0 ? ` using ${project.tech.join(', ')}` : '';
  const headline = `${ACTION_BY_STATUS[project.status]} "${project.title}"${tech}.`;
  const impact = project.description.trim().replace(/\.$/, '');
  const link = project.githubUrl ? ` Code: ${project.githubUrl}` : '';
  return [
    headline,
    impact
      ? `${impact}.${link}`
      : `Built to practise ${project.skillIds.map(skillName).join(', ')}.${link}`,
  ];
}

/** Compact professional summary assembled from profile and real project evidence. */
export function portfolioSummary(
  profile: Profile,
  projects: readonly Project[],
): { headline: string; summary: string; highlights: string[] } {
  const shipped = projects.filter((project) => project.status === 'shipped');
  const building = projects.filter((project) => project.status === 'building');
  const strongest = [...profile.skills].sort((a, b) => b.level - a.level).slice(0, 3);
  const skillsLine = strongest.map((skill) => skill.name).join(', ');
  return {
    headline: profile.headline || `${profile.name} · Aspiring developer`,
    summary: `${profile.name} is a year ${profile.year} ${profile.education.toUpperCase()} student exploring ${profile.interests.join(', ') || 'technology'}. Focused on building practical evidence through projects.`,
    highlights: [
      `${shipped.length} shipped project${shipped.length === 1 ? '' : 's'} and ${building.length} in progress.`,
      skillsLine ? `Working knowledge of ${skillsLine}.` : 'Skills are still being mapped.',
      `Goal: ${profile.goalStatement || 'exploring career paths'}.`,
    ],
  };
}

/** Percentage of portfolio completeness for identity guidance. */
export function portfolioCompleteness(projects: readonly Project[]): number {
  const checks = [
    projects.length > 0,
    projects.some((project) => project.status !== 'idea'),
    projects.some((project) => project.status === 'shipped'),
    projects.some((project) => project.githubUrl.length > 0),
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}
