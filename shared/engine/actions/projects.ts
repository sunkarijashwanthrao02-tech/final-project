import type { CareerState, Project, ProjectStatus } from '../../types';
import { applyAction, changeEntry } from '../action-core';
import { MAX_PROJECTS } from '../constants';
import { newId } from '../ids';

export interface NewProjectInput {
  readonly title: string;
  readonly description: string;
  readonly tech: readonly string[];
  readonly githubUrl: string;
  readonly status: ProjectStatus;
  readonly skillIds: readonly string[];
}

/** Adds a project to the showcase. */
export function addProject(
  state: CareerState,
  input: NewProjectInput,
  now: Date = new Date(),
): CareerState {
  if (state.projects.length >= MAX_PROJECTS) {
    return state;
  }
  const at = now.toISOString();
  const project: Project = { id: newId('project'), ...input, createdAt: at, updatedAt: at };
  return applyAction(
    state,
    { ...state, projects: [project, ...state.projects] },
    { title: 'Project added', module: 'build' },
    [
      changeEntry('build', `Added "${project.title}"`, 'content'),
      changeEntry('identity', 'Resume bullets and portfolio refreshed', 'content'),
    ],
    now,
  );
}

/** Updates an existing project in place. */
export function updateProject(
  state: CareerState,
  projectId: string,
  patch: Partial<NewProjectInput>,
  now: Date = new Date(),
): CareerState {
  const existing = state.projects.find((project) => project.id === projectId);
  if (!existing) {
    return state;
  }
  const project: Project = { ...existing, ...patch, updatedAt: now.toISOString() };
  return applyAction(
    state,
    {
      ...state,
      projects: state.projects.map((item) => (item.id === projectId ? project : item)),
    },
    { title: 'Project updated', module: 'build' },
    [changeEntry('build', `Updated "${project.title}"`, 'content')],
    now,
  );
}

/** Removes a project from the showcase. */
export function deleteProject(
  state: CareerState,
  projectId: string,
  now: Date = new Date(),
): CareerState {
  const project = state.projects.find((item) => item.id === projectId);
  if (!project) {
    return state;
  }
  return applyAction(
    state,
    {
      ...state,
      projects: state.projects.filter((item) => item.id !== projectId),
    },
    { title: 'Project removed', module: 'build' },
    [changeEntry('build', `Removed "${project.title}"`, 'content')],
    now,
  );
}
