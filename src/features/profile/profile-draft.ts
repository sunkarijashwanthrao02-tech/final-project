import type { EducationLevel, StudyYear } from '@shared/types';

/** Editable profile fields held in local form state. */
export interface ProfileDraft {
  name: string;
  headline: string;
  education: EducationLevel;
  institution: string;
  year: StudyYear;
  weeklyHours: number;
  goalStatement: string;
  interests: string[];
}

/** Converts the stored profile into editable form state. */
export const toDraft = (profile: {
  name: string;
  headline: string;
  education: EducationLevel;
  institution: string;
  year: StudyYear;
  weeklyHours: number;
  goalStatement: string;
  interests: readonly string[];
}): ProfileDraft => ({
  name: profile.name,
  headline: profile.headline,
  education: profile.education,
  institution: profile.institution,
  year: profile.year,
  weeklyHours: profile.weeklyHours,
  goalStatement: profile.goalStatement,
  interests: [...profile.interests],
});
