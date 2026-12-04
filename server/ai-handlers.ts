import type { RequestHandler } from 'express';
import {
  agentRequestSchema,
  agentResponseSchema,
  discoverRequestSchema,
  discoverResponseSchema,
} from '../shared/schemas/api';
import { AppError, ERROR_CODES, aiUnavailable } from './errors';
import { getRequestId, parseBody } from './middleware/request';
import { logger } from './logger';
import { cacheKey } from './services/ai-cache';
import type { TtlCache } from './services/ai-cache';
import { enrichPaths } from './services/discover-paths';
import type { GeminiClient } from './services/gemini';
import { buildAgentPrompt, buildDiscoverPrompt } from './services/prompts';

/** Cached discovery: validates Gemini output against the shared schema before returning it. */
export function createDiscoverHandler(
  gemini: GeminiClient | null,
  cache: TtlCache<unknown>,
): RequestHandler {
  return async (req, res) => {
    const body = parseBody(discoverRequestSchema, req);
    if (!gemini) {
      throw aiUnavailable();
    }
    const key = cacheKey('discover', body);
    const cached = cache.get(key);
    if (cached) {
      res.json({
        source: 'gemini',
        cached: true,
        paths: enrichPaths(discoverResponseSchema.parse(cached).paths),
      });
      return;
    }
    const parsed = discoverResponseSchema.safeParse(
      await gemini.generateJson(buildDiscoverPrompt(body.context)),
    );
    if (!parsed.success) {
      throw new AppError(
        ERROR_CODES.AI_INVALID_RESPONSE,
        502,
        'The AI returned an unexpected shape.',
      );
    }
    cache.set(key, parsed.data);
    logger.info('ai.discover', { requestId: getRequestId(res), paths: parsed.data.paths.length });
    res.json({ source: 'gemini', cached: false, paths: enrichPaths(parsed.data.paths) });
  };
}

/** Cached agent answers; module citations are validated so the UI can link them safely. */
export function createAgentHandler(
  gemini: GeminiClient | null,
  cache: TtlCache<unknown>,
): RequestHandler {
  return async (req, res) => {
    const body = parseBody(agentRequestSchema, req);
    if (!gemini) {
      throw aiUnavailable();
    }
    const key = cacheKey('agent', body);
    const cached = cache.get(key);
    if (cached) {
      res.json({ source: 'gemini', cached: true, ...agentResponseSchema.parse(cached) });
      return;
    }
    const raw = await gemini.generateJson(buildAgentPrompt(body.question, body.context));
    const parsed = agentResponseSchema.safeParse(raw);
    if (!parsed.success) {
      throw new AppError(
        ERROR_CODES.AI_INVALID_RESPONSE,
        502,
        'The AI returned an unexpected shape.',
      );
    }
    cache.set(key, parsed.data);
    logger.info('ai.agent', { requestId: getRequestId(res), modules: parsed.data.modules.length });
    res.json({ source: 'gemini', cached: false, ...parsed.data });
  };
}
