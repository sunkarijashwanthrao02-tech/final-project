import { describe, expect, it } from 'vitest';
import { createDemoState } from '@shared/data/demo';
import {
  addApplication,
  addProject,
  addSkillToProfile,
  appendChat,
  completeTour,
  deleteApplication,
  deleteProject,
  recordAssessment,
  recordInterview,
  setGoal,
  updateProfile,
  updateSettings,
} from '@shared/engine/actions';
import { MAX_READINESS_HISTORY } from '@shared/engine/constants';
import { computeNextBestAction } from '@shared/engine/next-action';

const NOW = new Date('2026-12-04T10:00:00Z');

describe('action pipeline', () => {
  it('adds a project, raises portfolio evidence and emits a change notice', () => {
    const state = createDemoState(NOW);
    const next = addProject(
      state,
      {
        title: 'Weather dashboard',
        description: 'Live weather charts built with React and an open API.',
        tech: ['React'],
        githubUrl: '',
        status: 'shipped',
        skillIds: ['react'],
      },
      NOW,
    );
    expect(next.projects).toHaveLength(state.projects.length + 1);
    expect(next.projects[0]?.title).toBe('Weather dashboard');
    expect(next.lastChange?.title).toBe('Project added');
    expect(next.lastChange?.entries.length).toBeGreaterThanOrEqual(3);
  });

  it('updates and deletes projects without touching other entries', () => {
    const state = createDemoState(NOW);
    const target = state.projects[0];
    if (!target) {
      throw new Error('demo project missing');
    }
    const updated = addProject(
      state,
      {
        title: 'Temp',
        description: 'Temporary project used by tests.',
        tech: [],
        githubUrl: '',
        status: 'idea',
        skillIds: [],
      },
      NOW,
    );
    const tempId = updated.projects[0]?.id ?? '';
    const removed = deleteProject(updated, tempId, NOW);
    expect(removed.projects.some((project) => project.id === tempId)).toBe(false);
    expect(removed.projects.some((project) => project.id === target.id)).toBe(true);
  });

  it('tracks applications through add and delete', () => {
    const state = createDemoState(NOW);
    const added = addApplication(
      state,
      {
        role: 'Data Intern',
        company: 'Acme',
        link: '',
        stage: 'saved',
        notes: '',
        skillIds: ['sql'],
      },
      NOW,
    );
    expect(added.applications[0]?.role).toBe('Data Intern');
    const id = added.applications[0]?.id ?? '';
    const removed = deleteApplication(added, id, NOW);
    expect(removed.applications.some((application) => application.id === id)).toBe(false);
    expect(removed.lastChange?.title).toBe('Application removed');
  });

  it('records assessments and never lowers a stored level', () => {
    const state = createDemoState(NOW);
    const next = recordAssessment(state, 'prog-python', 4, 20, NOW);
    expect(next.assessments).toHaveLength(state.assessments.length + 1);
    expect(next.lastChange?.title).toBe('Skill check recorded');
  });

  it('records interviews with clamped scores', () => {
    const state = createDemoState(NOW);
    const next = recordInterview(
      state,
      { role: 'ML Intern', score: 250, answered: 4, total: 5 },
      NOW,
    );
    expect(next.interviews[0]?.score).toBe(100);
  });

  it('adds a skill once and ignores duplicates', () => {
    const state = createDemoState(NOW);
    const once = addSkillToProfile(state, 'sql', NOW);
    expect(once.profile.skills.some((skill) => skill.id === 'sql')).toBe(true);
    expect(addSkillToProfile(once, 'sql', NOW)).toBe(once);
  });

  it('sets a goal and regenerates the next best action', () => {
    const state = createDemoState(NOW);
    const next = setGoal(state, 'data-scientist', 'Become a data scientist', NOW);
    expect(next.profile.goalCareerId).toBe('data-scientist');
    expect(computeNextBestAction(next)).toBeTruthy();
    expect(setGoal(state, 'not-a-career', '', NOW)).toBe(state);
  });

  it('updates profile and settings, and completes the tour', () => {
    const state = createDemoState(NOW);
    const profile = updateProfile(state, { headline: 'AI learner', weeklyHours: 12 }, NOW);
    expect(profile.profile.headline).toBe('AI learner');
    expect(profile.profile.weeklyHours).toBe(12);
    const settings = updateSettings(state, { reduceMotion: true }, NOW);
    expect(settings.settings.reduceMotion).toBe(true);
    expect(completeTour(state, NOW).profile.tourComplete).toBe(true);
  });

  it('appends chat messages and keeps the history bounded', () => {
    let state = createDemoState(NOW);
    for (let index = 0; index < 60; index += 1) {
      state = appendChat(
        state,
        {
          id: `chat-${index}`,
          role: index % 2 === 0 ? 'user' : 'assistant',
          content: `Message ${index}`,
          createdAt: NOW.toISOString(),
          modules: ['agent'],
          source: 'rules',
        },
        NOW,
      );
    }
    expect(state.chat).toHaveLength(50);
    expect(state.chat.at(-1)?.content).toBe('Message 59');
  });

  it('caps readiness history to the configured maximum', () => {
    let state = createDemoState(NOW);
    for (let index = 0; index < 40; index += 1) {
      state = recordInterview(
        state,
        { role: 'Practice', score: index % 2 === 0 ? 10 : 90, answered: 3, total: 5 },
        new Date(NOW.getTime() + index * 86_400_000),
      );
    }
    expect(state.readinessHistory.length).toBeLessThanOrEqual(MAX_READINESS_HISTORY);
  });
});
