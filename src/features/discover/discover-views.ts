import { getCareer } from '@shared/data/careers';
import { suggestCareerPaths } from '@shared/engine/discover';
import type { Profile } from '@shared/types';
import type { PathView } from './path-card';

/** Minimal path payload shared by the rules engine and the AI response. */
export interface PathSeed {
  readonly careerId: string;
  readonly reasons: readonly string[];
  readonly requiredSkills: readonly { readonly name: string; readonly target: number }[];
}

/** Inputs needed to enrich a raw path seed with catalog and match-score data. */
export interface PathViewContext {
  readonly profile: Profile;
  readonly interests: readonly string[];
  readonly ambition: string;
}

/** Builds a single displayable path, or null when the career id is unknown. */
function buildPathView(context: PathViewContext, seed: PathSeed): PathView | null {
  const { profile, interests, ambition } = context;
  const career = getCareer(seed.careerId);
  if (!career) {
    return null;
  }
  const scored = suggestCareerPaths({ ...profile, interests }, ambition).find(
    (item) => item.careerId === seed.careerId,
  );
  return {
    careerId: seed.careerId,
    title: career.title,
    tagline: career.tagline,
    summary: career.summary,
    matchScore: scored?.matchScore ?? 50,
    reasons: seed.reasons,
    requiredSkills:
      seed.requiredSkills.length > 0
        ? seed.requiredSkills
        : career.requiredSkills
            .slice(0, 6)
            .map((requirement) => ({ name: requirement.skillId, target: requirement.target })),
  };
}

/** Maps raw path seeds to displayable paths, dropping unknown careers. */
export function buildPathViews(context: PathViewContext, items: readonly PathSeed[]): PathView[] {
  return items
    .map((item) => buildPathView(context, item))
    .filter((item): item is PathView => item !== null);
}

/** Returns the validation message for the Discover form, or an empty string when valid. */
export function validateDiscoverInputs(interests: readonly string[], ambition: string): string {
  if (interests.length === 0) {
    return 'Pick at least one interest.';
  }
  if (ambition.trim().length < 10) {
    return 'Describe your ambition in at least ten characters.';
  }
  return '';
}
