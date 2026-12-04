import path from 'node:path';
import compression from 'compression';
import cors from 'cors';
import express, { type Express, type ErrorRequestHandler, type RequestHandler } from 'express';
import helmet from 'helmet';
import type { ServerConfig } from './config';
import { AppError, ERROR_CODES, toErrorBody } from './errors';
import { logger } from './logger';
import { getRequestId, requestId } from './middleware/request';
import { createApiRouter } from './routes';
import type { GeminiClient } from './services/gemini';

export interface AppDeps {
  readonly config: ServerConfig;
  readonly gemini?: GeminiClient | null;
}

/**
 * CSP directives. Scripts are strictly same-origin. Inline *style attributes*
 * (progress widths, chart geometry) are allowed; inline `<style>` blocks are
 * only allowed in development because Vite injects them at runtime.
 */
const cspDirectives = (env: ServerConfig['env']) => ({
  defaultSrc: ["'self'"],
  scriptSrc: ["'self'"],
  styleSrc: env === 'production' ? ["'self'"] : ["'self'", "'unsafe-inline'"],
  styleSrcAttr: ["'unsafe-inline'"],
  imgSrc: ["'self'", 'data:', 'https:'],
  fontSrc: ["'self'", 'data:'],
  connectSrc: ["'self'"],
  objectSrc: ["'none'"],
  baseUri: ["'self'"],
  formAction: ["'self'"],
  // Manus Preview embeds the app in a cross-site iframe; production allows only
  // the Manus surfaces to frame it (everything else remains blocked).
  frameAncestors: ["'self'", 'https://manus.im', 'https://*.manus.im', 'https://*.manus.computer'],
});

const securityHeaders = (env: ServerConfig['env']): RequestHandler =>
  helmet({
    contentSecurityPolicy: { directives: cspDirectives(env) },
    frameguard: false,
    crossOriginEmbedderPolicy: false,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    hsts: env === 'production' ? { maxAge: 31_536_000, includeSubDomains: true } : false,
  });

const corsOptions = (origins: readonly string[]) =>
  cors({
    origin: (origin, callback) => {
      if (!origin || origins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    maxAge: 86_400,
  });

const apiNotFound: RequestHandler = (_req, _res, next) => {
  next(new AppError(ERROR_CODES.NOT_FOUND, 404, 'API route not found.'));
};

const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  const id = getRequestId(res);
  const isJsonError = error instanceof SyntaxError && 'body' in error;
  const isTooLarge = error instanceof Error && 'type' in error && error.type === 'entity.too.large';
  const normalized = isJsonError
    ? new AppError(ERROR_CODES.VALIDATION, 400, 'Request body must be valid JSON.')
    : isTooLarge
      ? new AppError(ERROR_CODES.PAYLOAD_TOO_LARGE, 413, 'Request body exceeds the 50 kB limit.')
      : error;
  if (!(normalized instanceof AppError)) {
    logger.error('http.unhandled', {
      requestId: id,
      path: req.path,
      message: error instanceof Error ? error.name : 'unknown',
    });
  }
  const status = normalized instanceof AppError ? normalized.status : 500;
  res.status(status).json(toErrorBody(normalized, id));
};

const spaFallback =
  (clientDir: string): RequestHandler =>
  (req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api')) {
      next();
      return;
    }
    res.sendFile(path.join(clientDir, 'index.html'), (error) => {
      if (error) {
        next();
      }
    });
  };

/** Creates the configured Express app. Pure factory, used by server and tests. */
export function createApp({ config, gemini = null }: AppDeps): Express {
  const app = express();
  const clientDir = path.resolve(process.cwd(), 'dist/client');
  app.disable('x-powered-by');
  app.use(requestId);
  app.use(compression({ threshold: 1024 }));
  app.use(securityHeaders(config.env));
  app.use(corsOptions(config.corsOrigins));
  app.use(express.json({ limit: '50kb', strict: true }));

  app.use('/api', createApiRouter({ config, gemini }));
  app.use('/api', apiNotFound);

  if (config.env === 'production') {
    app.use(
      '/assets',
      express.static(path.join(clientDir, 'assets'), { immutable: true, maxAge: '1y' }),
    );
    app.use(express.static(clientDir, { index: false, maxAge: '1h' }));
    app.use(spaFallback(clientDir));
  }
  app.use(errorHandler);
  return app;
}
