import { Router, type RequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { createAgentHandler, createDiscoverHandler } from './ai-handlers';
import { requireAuth, signSession } from './auth';
import type { ServerConfig } from './config';
import { AppError, ERROR_CODES } from './errors';
import { parseBody } from './middleware/request';
import { TtlCache } from './services/ai-cache';
import type { GeminiClient } from './services/gemini';

const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 20;

const sessionSchema = z.object({
  userId: z
    .string()
    .trim()
    .regex(/^[\w-]{3,80}$/),
});

const createLimiter = (): RequestHandler =>
  rateLimit({
    windowMs: RATE_WINDOW_MS,
    limit: RATE_LIMIT,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(
        new AppError(ERROR_CODES.RATE_LIMITED, 429, 'Too many AI requests. Try again in a minute.'),
      );
    },
  });

export interface RouterDeps {
  readonly config: ServerConfig;
  readonly gemini: GeminiClient | null;
}

/** Builds all API routes. Dependencies are injected for testability. */
export function createApiRouter({ config, gemini }: RouterDeps): Router {
  const router = Router();
  const cache = new TtlCache<unknown>(config.aiCacheTtlMs);

  router.get('/health', (_req, res) => {
    res.json({ status: 'ok', ai: config.aiEnabled ? 'configured' : 'offline', version: '1.0.0' });
  });
  router.post('/session', (req, res) => {
    const { userId } = parseBody(sessionSchema, req);
    if (!config.sessionSecret) {
      res.json({ token: null, expiresAt: null });
      return;
    }
    res.json(signSession(userId, config.sessionSecret, config.sessionTtlSeconds));
  });

  const aiRouter = Router();
  aiRouter.use(createLimiter());
  aiRouter.use(requireAuth(config.sessionSecret));
  aiRouter.post('/discover', createDiscoverHandler(gemini, cache));
  aiRouter.post('/agent', createAgentHandler(gemini, cache));

  router.use('/ai', aiRouter);
  return router;
}
