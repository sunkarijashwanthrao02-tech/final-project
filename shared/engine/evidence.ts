import type { Profile, Roadmap, Skill, SkillLevel } from '../types';
import { clampLevel } from './gaps';

/** Completed roadmap tasks needed for the first and second evidence level. */
const FIRST_EVIDENCE_AT = 1;
const SECOND_EVIDENCE_AT = 3;

/** Counts completed roadmap tasks that reference each skill. */
export function completedTaskCounts(roadmap: Roadmap | null): Map<string, number> {
  const counts = new Map<string, number>();
  if (!roadmap) {
    return counts;
  }
  for (const milestone of roadmap.milestones) {
    for (const task of milestone.tasks) {
      if (!task.done) {
        continue;
      }
      for (const skillId of task.skillIds) {
        counts.set(skillId, (counts.get(skillId) ?? 0) + 1);
      }
    }
  }
  return counts;
}

/** Evidence bonus for a skill: 0, 1 or 2 levels from completed roadmap work. */
export function evidenceBonus(count: number): number {
  if (count >= SECOND_EVIDENCE_AT) {
    return 2;
  }
  if (count >= FIRST_EVIDENCE_AT) {
    return 1;
  }
  return 0;
}

/**
 * Returns a profile whose skill levels include roadmap evidence. Base levels are
 * never mutated, so un-checking a task automatically rolls the evidence back.
 */
export function effectiveProfile(profile: Profile, roadmap: Roadmap | null): Profile {
  const counts = completedTaskCounts(roadmap);
  if (counts.size === 0) {
    return profile;
  }
  const skills: Skill[] = profile.skills.map((skill) => {
    const bonus = evidenceBonus(counts.get(skill.id) ?? 0);
    const level = clampLevel(skill.level + bonus) as SkillLevel;
    return level === skill.level ? skill : { ...skill, level, source: 'project' };
  });
  const known = new Set(skills.map((skill) => skill.id));
  for (const [skillId, count] of counts) {
    const bonus = evidenceBonus(count);
    if (bonus > 0 && !known.has(skillId)) {
      skills.push({
        id: skillId,
        name: skillId,
        level: clampLevel(bonus) as SkillLevel,
        source: 'project',
        updatedAt: profile.updatedAt,
      });
    }
  }
  return { ...profile, skills };
}

/** How many skills currently receive an evidence bonus. */
export function evidenceSkillCount(roadmap: Roadmap | null): number {
  let count = 0;
  for (const value of completedTaskCounts(roadmap).values()) {
    if (evidenceBonus(value) > 0) {
      count += 1;
    }
  }
  return count;
}
