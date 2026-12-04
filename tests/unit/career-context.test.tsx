import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, renderHook, waitFor } from '@testing-library/react';
import { createDemoState } from '@shared/data/demo';
import type { PersistenceAdapter } from '@/store/persistence';
import type { Session } from '@/features/auth/auth-context';

const NOW = new Date('2026-12-04T10:00:00Z');
const demoUser: Session = {
  id: 'demo-student',
  name: 'Aarav Sharma',
  email: 'aarav.demo@careeros.app',
  demo: true,
};

const auth = vi.hoisted(() => ({ user: null as Session | null }));
const adapterMock = vi.hoisted(() => ({
  mode: 'local' as const,
  label: 'Demo storage',
  load: vi.fn(),
  save: vi.fn(),
  clear: vi.fn(),
}));

vi.mock('@/features/auth/auth-context', () => ({
  useAuth: () => ({
    user: auth.user,
    login: vi.fn(),
    register: vi.fn(),
    startDemo: vi.fn(),
    logout: vi.fn(),
  }),
}));

vi.mock('@/store/persistence', () => ({
  createPersistence: () => adapterMock as unknown as PersistenceAdapter,
}));

const { CareerProvider, useCareer, useCareerState } = await import('@/store/career-context');

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <CareerProvider>{children}</CareerProvider>
);

const renderCareer = () => renderHook(() => useCareer(), { wrapper });

beforeEach(() => {
  auth.user = null;
  adapterMock.load.mockReset().mockResolvedValue(createDemoState(NOW));
  adapterMock.save.mockReset().mockResolvedValue(undefined);
  adapterMock.clear.mockReset().mockResolvedValue(undefined);
  document.documentElement.dataset.reduceMotion = '';
  document.documentElement.dataset.compact = '';
});

describe('CareerProvider', () => {
  it('stays ready with no state when signed out', () => {
    const { result } = renderCareer();
    expect(result.current.status).toBe('ready');
    expect(result.current.state).toBeNull();
  });

  it('loads the demo state for a demo session and exposes storage metadata', async () => {
    auth.user = demoUser;
    const { result } = renderCareer();
    await waitFor(() => expect(result.current.state?.profile.name).toBe('Aarav Sharma'));
    expect(result.current.storageLabel).toBe('Demo storage');
    expect(result.current.storageMode).toBe('local');
  });

  it('falls back to a fresh state when loading fails', async () => {
    auth.user = demoUser;
    adapterMock.load.mockRejectedValue(new Error('boom'));
    const { result } = renderCareer();
    await waitFor(() => expect(result.current.state).not.toBeNull());
  });

  it('persists changes after the debounce and reports save failures', async () => {
    auth.user = demoUser;
    const { result } = renderCareer();
    await waitFor(() => expect(result.current.state).not.toBeNull());
    adapterMock.save.mockRejectedValue(new Error('full'));
    act(() => result.current.actions.updateSettings({ compactMode: true }));
    await waitFor(() => expect(result.current.persistenceError).toMatch(/could not be saved/i));
    expect(document.documentElement.dataset.compact).toBe('true');
  });

  it('runs every action through the shared state', async () => {
    auth.user = demoUser;
    const { result } = renderCareer();
    await waitFor(() => expect(result.current.state).not.toBeNull());
    const firstTask = result.current.state?.roadmap?.milestones[0]?.tasks[0];
    act(() => result.current.actions.completeTask(firstTask?.id ?? '', true));
    expect(result.current.state?.lastChange?.title).toBeTruthy();
    act(() => result.current.dismissChange());
    expect(result.current.state?.lastChange).toBeNull();
    act(() => result.current.actions.updateSettings({ reduceMotion: true }));
    expect(document.documentElement.dataset.reduceMotion).toBe('true');
    act(() =>
      result.current.actions.appendChat({
        id: 'm1',
        role: 'user',
        content: 'hi',
        at: NOW.toISOString(),
      }),
    );
    expect(result.current.state?.chat.some((message) => message.id === 'm1')).toBe(true);
    act(() => result.current.actions.completeTour());
    expect(result.current.state?.settings).toBeTruthy();
    act(() => result.current.actions.generatePlan());
    act(() => result.current.actions.setGoal('ai-engineer', 'Ship an AI product'));
    act(() => result.current.actions.updateProfile({ headline: 'Updated headline' }));
    expect(result.current.state?.profile.headline).toBe('Updated headline');
    act(() => result.current.actions.addSkill('llm'));
    act(() => result.current.actions.recordAssessment('prog-python', 4, 5));
    expect(result.current.state?.assessments.length).toBeGreaterThan(0);
    act(() => result.current.actions.recordInterview('ML intern', 80, 5, 5));
    expect(result.current.state?.interviews[0]?.score).toBe(80);
    act(() =>
      result.current.actions.addProject({
        title: 'Ctx project',
        description: 'Tests actions',
        tech: ['TS'],
        githubUrl: '',
        status: 'idea',
        skillIds: ['prog-ts'],
      }),
    );
    const projectId = result.current.state?.projects[0]?.id ?? '';
    act(() => result.current.actions.updateProject(projectId, { status: 'building' }));
    expect(result.current.state?.projects[0]?.status).toBe('building');
    act(() => result.current.actions.deleteProject(projectId));
    expect(result.current.state?.projects.some((project) => project.id === projectId)).toBe(false);
    act(() =>
      result.current.actions.addApplication({
        role: 'Intern',
        company: 'Acme',
        link: '',
        stage: 'saved',
        notes: '',
        skillIds: [],
      }),
    );
    const applicationId = result.current.state?.applications[0]?.id ?? '';
    act(() => result.current.actions.updateApplication(applicationId, { stage: 'offer' }));
    expect(result.current.state?.applications[0]?.stage).toBe('offer');
    act(() => result.current.actions.deleteApplication(applicationId));
    expect(result.current.state?.applications.some((item) => item.id === applicationId)).toBe(
      false,
    );
  });

  it('resets the demo through the adapter', async () => {
    auth.user = demoUser;
    const { result } = renderCareer();
    await waitFor(() => expect(result.current.state).not.toBeNull());
    await act(() => result.current.resetDemo());
    expect(adapterMock.clear).toHaveBeenCalledWith(demoUser.id);
    expect(adapterMock.save).toHaveBeenCalledWith(
      demoUser.id,
      expect.objectContaining({ version: 1 }),
    );
  });

  it('throws outside the provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => renderHook(() => useCareer())).toThrow(/inside CareerProvider/);
    expect(() => renderHook(() => useCareerState())).toThrow(/inside CareerProvider/);
    spy.mockRestore();
  });

  it('throws when state is not loaded for protected screens', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => renderHook(() => useCareerState(), { wrapper })).toThrow(/not loaded/);
    spy.mockRestore();
  });

  it('renders children', () => {
    const { getByText } = render(
      <CareerProvider>
        <span>child</span>
      </CareerProvider>,
    );
    expect(getByText('child')).toBeTruthy();
  });
});
