import { CAREER_IDS, getCareer } from '../../shared/data/careers';
import type { DiscoverPath } from '../../shared/schemas/api';

/** Fills duplicate or unknown career ids so the client always gets three distinct paths. */
export function normalizePaths(paths: readonly DiscoverPath[]): DiscoverPath[] {
  const seen = new Set<string>();
  const unique = paths.filter((path) => {
    if (seen.has(path.careerId)) {
      return false;
    }
    seen.add(path.careerId);
    return true;
  });
  for (const careerId of CAREER_IDS) {
    if (unique.length >= 3) {
      break;
    }
    if (!seen.has(careerId)) {
      unique.push({
        careerId,
        reasons: ['A broader option worth comparing against your top interests'],
        requiredSkills: (getCareer(careerId)?.requiredSkills ?? [])
          .slice(0, 6)
          .map((requirement) => ({
            name: requirement.skillId,
            target: requirement.target,
          })),
      });
    }
  }
  return unique.slice(0, 3);
}

/** Adds display metadata from the local career catalogue to AI-returned paths. */
export function enrichPaths(paths: readonly DiscoverPath[]): DiscoverPath[] {
  return normalizePaths(paths).map((path) => {
    const career = getCareer(path.careerId);
    return {
      ...path,
      title: career?.title ?? path.careerId,
      tagline: career?.tagline ?? '',
      summary: career?.summary ?? '',
    };
  });
}
