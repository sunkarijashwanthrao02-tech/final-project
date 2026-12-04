// @vitest-environment node
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../../server/app';
import type { ServerConfig } from '../../server/config';
import { signSession } from '../../server/auth';
import type { GeminiClient } from '../../server/services/gemini';

const SECRET = 'test-secret-that-is-long-enough-32ch';

const configFor = (overrides: Partial<ServerConfig> = {}): ServerConfig => ({
  env: 'test',
  port: 0,
  corsOrigins: ['http://localhost:5173'],
  geminiApiKey: undefined,
  geminiModel: 'gemini-test',
  aiTimeoutMs: 5_000,
  aiCacheTtlMs: 60_000,
  sessionSecret: undefined,
  sessionTtlSeconds: 3_600,
  aiEnabled: false,
  authEnabled: false,
  ...overrides,
});

const discoverBody = {
  context: {
    name: 'Aarav',
    education: 'btech',
    year: 1,
    interests: ['AI & Machine Learning'],
    skills: [{ name: 'Python', level: 1 }],
    ambition: 'Become an AI engineer',
  },
};

const agentBody = {
  question: 'What should I do this week?',
  context: {
    name: 'Aarav',
    education: 'btech',
    year: 1,
    goal: 'AI Engineer',
    readiness: 42,
    readinessLabel: 'Building foundations',
    gaps: [{ name: 'Python', current: 1, target: 4 }],
    nextAction: 'Complete: Build working knowledge of Python',
    roadmapProgress: 12,
    projects: ['Study notes bot'],
    applications: 1,
    modules: ['roadmap'],
  },
};

const geminiReturning = (payload: unknown): GeminiClient => ({
  generateJson: vi.fn(async () => payload),
});

const validPaths = {
  paths: [
    {
      careerId: 'ai-engineer',
      reasons: ['Matches your interest in AI'],
      requiredSkills: [{ name: 'Python', target: 4 }],
    },
    {
      careerId: 'data-scientist',
      reasons: ['Analytical foundation'],
      requiredSkills: [{ name: 'Statistics', target: 3 }],
    },
    {
      careerId: 'full-stack-developer',
      reasons: ['Builds products end to end'],
      requiredSkills: [{ name: 'JavaScript', target: 3 }],
    },
  ],
};

describe('health and session', () => {
  it('reports health without exposing secrets', async () => {
    const response = await request(createApp({ config: configFor() })).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok', ai: 'offline', version: '1.0.0' });
    expect(JSON.stringify(response.body)).not.toContain('geminiApiKey');
  });

  it('returns a null token when sessions are not configured', async () => {
    const response = await request(createApp({ config: configFor() }))
      .post('/api/session')
      .send({ userId: 'user-123' });
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ token: null, expiresAt: null });
  });

  it('signs a verifiable session when a secret is configured', async () => {
    const response = await request(
      createApp({ config: configFor({ sessionSecret: SECRET, authEnabled: true }) }),
    )
      .post('/api/session')
      .send({ userId: 'user-123' });
    expect(response.status).toBe(200);
    expect(typeof response.body.token).toBe('string');
  });

  it('rejects malformed session bodies', async () => {
    const response = await request(createApp({ config: configFor() }))
      .post('/api/session')
      .send({ userId: 'no spaces!' });
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('request handling', () => {
  it('adds a request id and echoes it in errors', async () => {
    const response = await request(createApp({ config: configFor() }))
      .post('/api/ai/discover')
      .send({});
    expect(response.status).toBe(400);
    expect(response.headers['x-request-id']).toBeDefined();
    expect(response.body.error.requestId).toBe(response.headers['x-request-id']);
    expect(response.body.error.details).toBeUndefined();
  });

  it('returns a 404 JSON shape for unknown API routes', async () => {
    const response = await request(createApp({ config: configFor() })).get('/api/nope');
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });

  it('rejects JSON bodies over 50 kB with 413', async () => {
    const response = await request(createApp({ config: configFor() }))
      .post('/api/ai/discover')
      .set('Content-Type', 'application/json')
      .send(JSON.stringify({ context: { ...discoverBody.context, ambition: 'x'.repeat(60_000) } }));
    expect(response.status).toBe(413);
    expect(response.body.error.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('rejects malformed JSON with 400', async () => {
    const response = await request(createApp({ config: configFor() }))
      .post('/api/ai/discover')
      .set('Content-Type', 'application/json')
      .send('{"context":');
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('AI routes', () => {
  it('returns 503 with a rule-based fallback hint when Gemini is not configured', async () => {
    const response = await request(createApp({ config: configFor() }))
      .post('/api/ai/discover')
      .send(discoverBody);
    expect(response.status).toBe(503);
    expect(response.body.error.code).toBe('AI_UNAVAILABLE');
    expect(response.body.error.message).toContain('Rule-based');
  });

  it('returns validated discovery paths and caches identical requests', async () => {
    const gemini = geminiReturning(validPaths);
    const app = createApp({ config: configFor(), gemini });
    const first = await request(app).post('/api/ai/discover').send(discoverBody);
    expect(first.status).toBe(200);
    expect(first.body.source).toBe('gemini');
    expect(first.body.cached).toBe(false);
    expect(first.body.paths).toHaveLength(3);
    expect(first.body.paths[0].title).toBeTruthy();
    const second = await request(app).post('/api/ai/discover').send(discoverBody);
    expect(second.body.cached).toBe(true);
    expect(gemini.generateJson).toHaveBeenCalledTimes(1);
  });

  it('fills duplicate career ids so three distinct paths are always returned', async () => {
    const duplicated = { paths: [validPaths.paths[0], validPaths.paths[0], validPaths.paths[1]] };
    const response = await request(
      createApp({ config: configFor(), gemini: geminiReturning(duplicated) }),
    )
      .post('/api/ai/discover')
      .send(discoverBody);
    expect(response.status).toBe(200);
    expect(
      new Set(response.body.paths.map((path: { careerId: string }) => path.careerId)).size,
    ).toBe(3);
  });

  it('maps invalid AI output to a 502 without leaking details', async () => {
    const response = await request(
      createApp({ config: configFor(), gemini: geminiReturning({ paths: [] }) }),
    )
      .post('/api/ai/discover')
      .send(discoverBody);
    expect(response.status).toBe(502);
    expect(response.body.error.code).toBe('AI_INVALID_RESPONSE');
  });

  it('validates agent answers and rejects unsafe links', async () => {
    const ok = await request(
      createApp({
        config: configFor(),
        gemini: geminiReturning({
          answer: 'Focus on one roadmap task.',
          modules: ['roadmap'],
          actions: [{ label: 'Open roadmap', href: '/roadmap' }],
        }),
      }),
    )
      .post('/api/ai/agent')
      .send(agentBody);
    expect(ok.status).toBe(200);
    expect(ok.body.modules).toEqual(['roadmap']);

    const unsafe = await request(
      createApp({
        config: configFor(),
        gemini: geminiReturning({
          answer: 'Click here.',
          modules: ['agent'],
          actions: [{ label: 'Evil', href: 'javascript:alert(1)' }],
        }),
      }),
    )
      .post('/api/ai/agent')
      .send(agentBody);
    expect(unsafe.status).toBe(502);
  });

  it('rate limits AI traffic after 20 requests per minute', async () => {
    const app = createApp({ config: configFor() });
    for (let index = 0; index < 20; index += 1) {
      const response = await request(app).post('/api/ai/discover').send(discoverBody);
      expect(response.status).toBe(503);
    }
    const limited = await request(app).post('/api/ai/discover').send(discoverBody);
    expect(limited.status).toBe(429);
    expect(limited.body.error.code).toBe('RATE_LIMITED');
  });

  it('requires a session token when auth is configured', async () => {
    const app = createApp({ config: configFor({ sessionSecret: SECRET, authEnabled: true }) });
    const anonymous = await request(app).post('/api/ai/discover').send(discoverBody);
    expect(anonymous.status).toBe(401);
    const { token } = signSession('user-1', SECRET, 3_600);
    const authorized = await request(app)
      .post('/api/ai/discover')
      .set('Authorization', `Bearer ${token}`)
      .send(discoverBody);
    expect(authorized.status).toBe(503);
  });
});

describe('error handling and hardening', () => {
  it('rejects malformed JSON with the single error shape', async () => {
    const app = createApp({ config: configFor() });
    const response = await request(app)
      .post('/api/session')
      .set('Content-Type', 'application/json')
      .send('{"userId":');
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.requestId).toBeTruthy();
  });

  it('rejects bodies over 50 kB before routing', async () => {
    const app = createApp({ config: configFor() });
    const response = await request(app)
      .post('/api/session')
      .send({ userId: 'x'.repeat(60 * 1024) });
    expect(response.status).toBe(413);
    expect(response.body.error.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('returns a typed 404 for unknown API routes', async () => {
    const app = createApp({ config: configFor() });
    const response = await request(app).get('/api/does-not-exist');
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });

  it('only echoes CORS headers for allowlisted origins', async () => {
    const app = createApp({ config: configFor() });
    const allowed = await request(app).get('/api/health').set('Origin', 'http://localhost:5173');
    expect(allowed.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    const blocked = await request(app).get('/api/health').set('Origin', 'https://evil.example');
    expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('sets strict security headers and hides Express', async () => {
    const app = createApp({ config: configFor() });
    const response = await request(app).get('/api/health');
    expect(response.headers['x-powered-by']).toBeUndefined();
    expect(response.headers['content-security-policy']).toContain("default-src 'self'");
    expect(response.headers['x-content-type-options']).toBe('nosniff');
  });

  it('only allows inline style blocks in development', async () => {
    const dev = await request(createApp({ config: configFor() })).get('/api/health');
    const prod = await request(createApp({ config: configFor({ env: 'production' }) })).get(
      '/api/health',
    );
    expect(dev.headers['content-security-policy']).toContain("style-src 'self' 'unsafe-inline'");
    expect(prod.headers['content-security-policy']).toMatch(/style-src 'self';/);
    expect(prod.headers['content-security-policy']).toContain("style-src-attr 'unsafe-inline'");
    expect(prod.headers['content-security-policy']).toContain("script-src 'self'");
  });

  it('serves the SPA shell in production and falls back to the error handler', async () => {
    const { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } = await import('node:fs');
    const clientDir = `${process.cwd()}/dist/client`;
    const indexPath = `${clientDir}/index.html`;
    mkdirSync(clientDir, { recursive: true });
    // Preserve a real build output so running tests never clobbers dist/client.
    const previous = existsSync(indexPath) ? readFileSync(indexPath) : null;
    writeFileSync(indexPath, '<!doctype html><title>CareerOS</title>');
    try {
      const app = createApp({ config: configFor({ env: 'production' }) });
      const page = await request(app).get('/dashboard');
      expect(page.status).toBe(200);
      expect(page.text).toContain('CareerOS');
      const missing = await request(app).get('/api/missing');
      expect(missing.status).toBe(404);
    } finally {
      if (previous) {
        writeFileSync(indexPath, previous);
      } else {
        rmSync(indexPath, { force: true });
      }
    }
  });

  it('maps unexpected router errors to a generic 500 without leaking details', async () => {
    const gemini: GeminiClient = {
      generateJson: vi.fn().mockRejectedValue(new TypeError('secret internals')),
    };
    const app = createApp({
      config: configFor({
        aiEnabled: true,
        geminiApiKey: '1234567890abcdef',
        sessionSecret: SECRET,
        authEnabled: true,
      }),
      gemini,
    });
    const { token } = signSession('user-2', SECRET, 3_600);
    const response = await request(app)
      .post('/api/ai/discover')
      .set('Authorization', `Bearer ${token}`)
      .send(discoverBody);
    expect(response.status).toBe(500);
    expect(JSON.stringify(response.body)).not.toContain('secret internals');
    expect(response.body.error.code).toBe('INTERNAL_ERROR');
  });
});
