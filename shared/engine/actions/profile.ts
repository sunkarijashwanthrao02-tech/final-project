import { getCareer } from '../../data/careers';
import { skillName } from '../../data/skills';
import type { CareerState, Profile, Settings, Skill } from '../../types';
import { applyAction, changeEntry, type ProfilePatch } from '../action-core';

/** Updates editable profile fields and marks onboarding complete when asked. */
export function updateProfile(
  state: CareerState,
  patch: ProfilePatch,
  now: Date = new Date(),
): CareerState {
  const profile: Profile = { ...state.profile, ...patch, updatedAt: now.toISOString() };
  return applyAction(
    state,
    { ...state, profile },
    { title: 'Profile updated', module: 'profile' },
    [changeEntry('profile', 'Profile saved', 'content')],
    now,
  );
}

/** Sets the career goal; the roadmap is generated explicitly from the Roadmap page. */
export function setGoal(
  state: CareerState,
  careerId: string,
  goalStatement: string,
  now: Date = new Date(),
): CareerState {
  const career = getCareer(careerId);
  if (!career) {
    return state;
  }
  const profile: Profile = {
    ...state.profile,
    goalCareerId: career.id,
    goalStatement: goalStatement.trim() || `Become a ${career.title}`,
    updatedAt: now.toISOString(),
  };
  return applyAction(
    state,
    { ...state, profile },
    { title: `Goal set: ${career.title}`, module: 'discover' },
    [
      changeEntry('discover', `Goal set to ${career.title}`, 'content'),
      changeEntry('roadmap', 'Roadmap can now be generated from this goal', 'info'),
    ],
    now,
  );
}

/** Updates display settings. */
export function updateSettings(
  state: CareerState,
  patch: Partial<Settings>,
  now: Date = new Date(),
): CareerState {
  return applyAction(
    state,
    { ...state, settings: { ...state.settings, ...patch } },
    { title: 'Settings updated', module: 'dashboard' },
    [changeEntry('dashboard', 'Preferences saved', 'info')],
    now,
  );
}

/** Marks the guided tour as complete so it does not reopen. */
export function completeTour(state: CareerState, now: Date = new Date()): CareerState {
  return updateProfile(state, { tourComplete: true }, now);
}

/** Adds a skill the learner confirmed (used by agent one-click actions). */
export function addSkillToProfile(
  state: CareerState,
  skillId: string,
  now: Date = new Date(),
): CareerState {
  if (state.profile.skills.some((skill) => skill.id === skillId)) {
    return state;
  }
  const skill: Skill = {
    id: skillId,
    name: skillName(skillId),
    level: 1,
    source: 'self',
    updatedAt: now.toISOString(),
  };
  return applyAction(
    state,
    { ...state, profile: { ...state.profile, skills: [...state.profile.skills, skill] } },
    { title: `Skill added: ${skill.name}`, module: 'profile' },
    [changeEntry('learn', `${skill.name} added at level 1 — gaps updated`, 'skill')],
    now,
  );
}
