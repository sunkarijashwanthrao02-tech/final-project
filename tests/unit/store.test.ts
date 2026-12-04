import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { createDemoState } from '@shared/data/demo';
import { FirestoreAdapter, StorageError, createPersistence } from '@/store/persistence';
import { addApplication, deleteApplication, updateApplication } from '@shared/engine/actions/jobs';
import { addProject, deleteProject, updateProject } from '@shared/engine/actions/projects';
import { MAX_PROJECTS } from '@shared/engine/constants';
import { useDebouncedValue } from '@/lib/hooks';

const NOW = new Date('2026-12-04T10:00:00Z');
const TOKEN_KEY = 'careeros.firebase.token';

describe('FirestoreAdapter', () => {
  const adapter = new FirestoreAdapter();
  const cloudAdapter = async () => {
    vi.stubEnv('VITE_FIREBASE_PROJECT_ID', 'demo-project');
    vi.resetModules();
    const module = await import('@/store/persistence');
    return new module.FirestoreAdapter();
  };
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

  beforeEach(() => {
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('refuses to operate without a session token', async () => {
    await expect(adapter.load('u1')).rejects.toBeInstanceOf(StorageError);
  });

  it('loads, saves and clears documents when authenticated', async () => {
    const cloud = await cloudAdapter();
    window.sessionStorage.setItem(TOKEN_KEY, 'firebase-token');
    const state = createDemoState(NOW);
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(json({}))
      .mockResolvedValueOnce(json({ fields: { state: { stringValue: JSON.stringify(state) } } }))
      .mockResolvedValueOnce(json({ fields: { state: { stringValue: '{bad json' } } }))
      .mockResolvedValueOnce(json({}))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);

    expect(await cloud.load('u1')).toBeNull();
    await cloud.save('u1', state);
    expect((await cloud.load('u1'))?.profile.name).toBe(state.profile.name);
    expect(await cloud.load('u1')).toBeNull();
    await cloud.clear('u1');

    const saveCall = fetchMock.mock.calls[1]?.[1] as RequestInit;
    expect(saveCall.method).toBe('PATCH');
    expect(String(saveCall.body)).toContain('stringValue');
  });

  it('throws typed errors for failed reads and writes', async () => {
    const cloud = await cloudAdapter();
    window.sessionStorage.setItem(TOKEN_KEY, 'firebase-token');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 500 })));
    await expect(cloud.load('u1')).rejects.toThrow('Could not load your cloud data.');
    await expect(cloud.save('u1', createDemoState(NOW))).rejects.toThrow(
      'Could not save to Firestore.',
    );
  });

  it('only selects Firestore when a token is present', () => {
    expect(createPersistence().mode).toBe('local');
  });
});

describe('application actions', () => {
  const input = {
    role: 'ML intern',
    company: 'Acme',
    link: 'https://acme.example',
    stage: 'saved' as const,
    notes: '',
    skillIds: ['prog-python'],
  };

  it('adds, updates and deletes applications with change notices', () => {
    const state = createDemoState(NOW);
    const added = addApplication(state, input, NOW);
    expect(added.applications[0]?.company).toBe('Acme');
    expect(added.lastChange?.title).toBe('Opportunity saved');
    expect(added.lastChange?.entries.some((entry) => entry.module === 'opportunities')).toBe(true);

    const applicationId = added.applications[0]?.id ?? '';
    const updated = updateApplication(added, applicationId, { stage: 'interview' }, NOW);
    expect(updated.applications[0]?.stage).toBe('interview');
    expect(updated.lastChange?.title).toBe('Application updated');

    const removed = deleteApplication(updated, applicationId, NOW);
    expect(removed.applications.some((item) => item.id === applicationId)).toBe(false);
    expect(removed.lastChange?.title).toBe('Application removed');
  });

  it('is a no-op for unknown ids', () => {
    const state = createDemoState(NOW);
    expect(updateApplication(state, 'missing', { notes: 'x' })).toBe(state);
    expect(deleteApplication(state, 'missing')).toBe(state);
  });
});

describe('project actions', () => {
  const input = {
    title: 'Tiny GPT',
    description: 'Trains a character-level model.',
    tech: ['Python'],
    githubUrl: '',
    status: 'building' as const,
    skillIds: ['ml'],
  };

  it('adds, updates and deletes projects', () => {
    const state = createDemoState(NOW);
    const added = addProject(state, input, NOW);
    expect(added.projects[0]?.title).toBe('Tiny GPT');
    expect(added.lastChange?.entries.some((entry) => entry.module === 'build')).toBe(true);
    expect(added.lastChange?.entries.some((entry) => entry.module === 'identity')).toBe(true);

    const projectId = added.projects[0]?.id ?? '';
    const updated = updateProject(added, projectId, { status: 'shipped' }, NOW);
    expect(updated.projects[0]?.status).toBe('shipped');
    expect(updated.lastChange?.title).toBe('Project updated');

    const removed = deleteProject(updated, projectId, NOW);
    expect(removed.projects.some((project) => project.id === projectId)).toBe(false);
  });

  it('ignores unknown project ids and respects the project cap', () => {
    const state = createDemoState(NOW);
    expect(updateProject(state, 'missing', {})).toBe(state);
    expect(deleteProject(state, 'missing')).toBe(state);
    const full = {
      ...state,
      projects: Array.from({ length: MAX_PROJECTS }, (_, index) => ({
        ...input,
        id: `p-${index}`,
        createdAt: NOW.toISOString(),
        updatedAt: NOW.toISOString(),
      })),
    };
    expect(addProject(full, input, NOW)).toBe(full);
  });
});

describe('useDebouncedValue', () => {
  it('only publishes the latest value after the delay', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 100), {
      initialProps: { value: 'a' },
    });
    expect(result.current).toBe('a');
    rerender({ value: 'b' });
    expect(result.current).toBe('a');
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current).toBe('b');
    vi.useRealTimers();
  });
});
