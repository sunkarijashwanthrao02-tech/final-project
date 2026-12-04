import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createDemoState } from '@shared/data/demo';
import { cn, daysUntil, deadlineLabel, formatDate, humanize, initials } from '@/lib/utils';
import { LocalStorageAdapter, StorageError } from '@/store/persistence';
import { ApiClientError, postAi } from '@/lib/api';

const NOW = new Date('2026-12-04T10:00:00Z');

describe('utils', () => {
  it('joins only truthy class names', () => {
    expect(cn('a', false, null, 'b', undefined)).toBe('a b');
  });

  it('formats valid dates and falls back to a dash', () => {
    expect(formatDate('2026-12-04T10:00:00Z')).toMatch(/2026/);
    expect(formatDate(null)).toBe('—');
    expect(formatDate('not-a-date')).toBe('—');
  });

  it('computes day deltas and human labels', () => {
    expect(daysUntil('2026-12-07T10:00:00Z', NOW)).toBe(3);
    expect(daysUntil('bogus', NOW)).toBe(0);
    expect(deadlineLabel('2026-12-07T10:00:00Z', NOW)).toBe('3 days left');
    expect(deadlineLabel('2026-12-05T10:00:00Z', NOW)).toBe('1 day left');
    expect(deadlineLabel('2026-12-04T09:00:00Z', NOW)).toBe('Due today');
    expect(deadlineLabel('2026-12-01T10:00:00Z', NOW)).toBe('Overdue by 3 days');
    expect(deadlineLabel('2026-12-02T10:00:00Z', NOW)).toBe('Overdue by 2 days');
  });

  it('builds initials and humanizes identifiers', () => {
    expect(initials('  jashwanth sunkara rao ')).toBe('JS');
    expect(initials('Ada')).toBe('A');
    expect(humanize('ai_ml-paths')).toBe('Ai Ml Paths');
  });
});

describe('LocalStorageAdapter', () => {
  const adapter = new LocalStorageAdapter();

  beforeEach(() => {
    window.localStorage.clear();
  });

  it('round-trips a valid state', async () => {
    const state = createDemoState(NOW);
    await adapter.save('user-1', state);
    const loaded = await adapter.load('user-1');
    expect(loaded?.profile.name).toBe(state.profile.name);
  });

  it('returns null for missing or corrupt entries and discards tampered data', async () => {
    expect(await adapter.load('missing')).toBeNull();
    window.localStorage.setItem('careeros.state.v1.bad', '{"version":1}');
    expect(await adapter.load('bad')).toBeNull();
    expect(window.localStorage.getItem('careeros.state.v1.bad')).toBeNull();
    window.localStorage.setItem('careeros.state.v1.broken', '{not json');
    expect(await adapter.load('broken')).toBeNull();
  });

  it('clears a stored state', async () => {
    await adapter.save('user-2', createDemoState(NOW));
    await adapter.clear('user-2');
    expect(await adapter.load('user-2')).toBeNull();
  });

  it('throws a typed StorageError when the browser rejects writes', async () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    await expect(adapter.save('user-3', createDemoState(NOW))).rejects.toBeInstanceOf(StorageError);
    spy.mockRestore();
  });
});

describe('api client', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

  it('posts AI requests with the session token', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json({ token: 'session-token' }))
      .mockResolvedValueOnce(json({ answer: 'ok' }));
    vi.stubGlobal('fetch', fetchMock);

    const result = await postAi<{ answer: string }>('/api/agent', { question: 'hi' }, 'user-a');
    expect(result.answer).toBe('ok');
    const secondCall = fetchMock.mock.calls[1]?.[1] as RequestInit;
    expect((secondCall.headers as Record<string, string>).authorization).toBe(
      'Bearer session-token',
    );
  });

  it('maps structured server errors to ApiClientError', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json({ token: null }))
      .mockResolvedValueOnce(json({ error: { code: 'RATE_LIMITED', message: 'Slow down.' } }, 429));
    vi.stubGlobal('fetch', fetchMock);

    const failure = postAi('/api/agent', {}, 'user-b');
    await expect(failure).rejects.toMatchObject({ code: 'RATE_LIMITED', status: 429 });
    await expect(failure).rejects.toBeInstanceOf(ApiClientError);
  });

  it('refreshes an expired session token once after a 401', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json({ token: 'old-token' }))
      .mockResolvedValueOnce(json({ error: { code: 'UNAUTHORIZED', message: 'Expired.' } }, 401))
      .mockResolvedValueOnce(json({ token: 'new-token' }))
      .mockResolvedValueOnce(json({ answer: 'fresh' }));
    vi.stubGlobal('fetch', fetchMock);

    const result = await postAi<{ answer: string }>('/api/agent', {}, 'user-d');
    expect(result.answer).toBe('fresh');
    const retryCall = fetchMock.mock.calls[3]?.[1] as RequestInit;
    expect((retryCall.headers as Record<string, string>).authorization).toBe('Bearer new-token');
  });

  it('surfaces the 401 when no refreshed token is issued', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json({ token: null }))
      .mockResolvedValueOnce(json({ error: { code: 'UNAUTHORIZED', message: 'Expired.' } }, 401))
      .mockResolvedValueOnce(json({ token: null }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(postAi('/api/agent', {}, 'user-e')).rejects.toMatchObject({ status: 401 });
  });

  it('falls back to a generic error for non-JSON failures', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json({ token: null }))
      .mockResolvedValueOnce(new Response('oops', { status: 500 }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(postAi('/api/agent', {}, 'user-c')).rejects.toMatchObject({
      code: 'HTTP_ERROR',
      status: 500,
    });
  });
});
