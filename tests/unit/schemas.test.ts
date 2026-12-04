import { describe, expect, it } from 'vitest';
import { createDemoState } from '@shared/data/demo';
import { careerStateSchema } from '@shared/schemas/state';
import { agentResponseSchema, discoverResponseSchema } from '@shared/schemas/api';
import { signSession, verifySession } from '../../server/auth';

const NOW = new Date('2026-12-04T10:00:00Z');
const SECRET = 'test-secret-that-is-long-enough-32ch';

describe('persisted state schema', () => {
  it('accepts the seeded demo state', () => {
    const parsed = careerStateSchema.safeParse(createDemoState(NOW));
    expect(parsed.success).toBe(true);
  });

  it('rejects tampered or partial state', () => {
    expect(careerStateSchema.safeParse({ version: 2 }).success).toBe(false);
    expect(careerStateSchema.safeParse({}).success).toBe(false);
    expect(careerStateSchema.safeParse(null).success).toBe(false);
  });

  it('rejects invalid skill levels', () => {
    const state = createDemoState(NOW);
    const tampered = {
      ...state,
      profile: {
        ...state.profile,
        skills: [{ id: 'x', name: 'X', level: 9, source: 'self', updatedAt: NOW.toISOString() }],
      },
    };
    expect(careerStateSchema.safeParse(tampered).success).toBe(false);
  });
});

describe('AI response schemas', () => {
  it('rejects unknown modules and unsafe links', () => {
    const unsafe = agentResponseSchema.safeParse({
      answer: 'Do this next.',
      modules: ['dashboard'],
      actions: [{ label: 'Click', href: 'https://evil.example' }],
    });
    expect(unsafe.success).toBe(false);
    const unknownModule = agentResponseSchema.safeParse({
      answer: 'Do this next.',
      modules: ['not-a-module'],
      actions: [],
    });
    expect(unknownModule.success).toBe(false);
  });

  it('requires exactly three discovery paths', () => {
    expect(discoverResponseSchema.safeParse({ paths: [] }).success).toBe(false);
    expect(
      discoverResponseSchema.safeParse({
        paths: [
          {
            careerId: 'ai-engineer',
            reasons: ['Good fit'],
            requiredSkills: [{ name: 'Python', target: 4 }],
          },
          { careerId: 'data-scientist', reasons: ['Analytical fit'], requiredSkills: [] },
        ],
      }).success,
    ).toBe(false);
  });
});

describe('session tokens', () => {
  it('signs and verifies a token round-trip', () => {
    const { token, expiresAt } = signSession('user-1', SECRET, 3600, NOW.getTime());
    expect(expiresAt).toBeGreaterThan(NOW.getTime() / 1000);
    expect(verifySession(token, SECRET, NOW.getTime())).toBe('user-1');
  });

  it('rejects tampered tokens and wrong secrets', () => {
    const { token } = signSession('user-1', SECRET, 3600, NOW.getTime());
    expect(verifySession(`${token}x`, SECRET, NOW.getTime())).toBeNull();
    expect(verifySession(token, `${SECRET}x`, NOW.getTime())).toBeNull();
    expect(verifySession('not-a-token', SECRET, NOW.getTime())).toBeNull();
  });

  it('rejects expired tokens', () => {
    const { token } = signSession('user-1', SECRET, 60, NOW.getTime());
    expect(verifySession(token, SECRET, NOW.getTime() + 61_000)).toBeNull();
  });
});
