import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(8787),
  CORS_ORIGINS: z.string().default('http://localhost:5173,http://localhost:4173'),
  GEMINI_API_KEY: z.string().trim().min(10).optional(),
  GEMINI_MODEL: z.string().trim().min(1).max(80).default('gemini-2.0-flash'),
  AI_TIMEOUT_MS: z.coerce.number().int().min(1000).max(60_000).default(15_000),
  AI_CACHE_TTL_MS: z.coerce.number().int().min(0).max(3_600_000).default(600_000),
  SESSION_SECRET: z.string().min(32).optional(),
  SESSION_TTL_SECONDS: z.coerce.number().int().min(60).max(604_800).default(86_400),
});

export interface ServerConfig {
  readonly env: 'development' | 'test' | 'production';
  readonly port: number;
  readonly corsOrigins: readonly string[];
  readonly geminiApiKey: string | undefined;
  readonly geminiModel: string;
  readonly aiTimeoutMs: number;
  readonly aiCacheTtlMs: number;
  readonly sessionSecret: string | undefined;
  readonly sessionTtlSeconds: number;
  readonly aiEnabled: boolean;
  readonly authEnabled: boolean;
}

/** Parses and freezes configuration. Invalid values fail fast at startup. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): ServerConfig {
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) {
    const fields = parsed.error.issues.map((issue) => issue.path.join('.')).join(', ');
    throw new Error(`Invalid environment configuration: ${fields}`);
  }
  const value = parsed.data;
  return Object.freeze({
    env: value.NODE_ENV,
    port: value.PORT,
    corsOrigins: value.CORS_ORIGINS.split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
    geminiApiKey: value.GEMINI_API_KEY,
    geminiModel: value.GEMINI_MODEL,
    aiTimeoutMs: value.AI_TIMEOUT_MS,
    aiCacheTtlMs: value.AI_CACHE_TTL_MS,
    sessionSecret: value.SESSION_SECRET,
    sessionTtlSeconds: value.SESSION_TTL_SECONDS,
    aiEnabled: Boolean(value.GEMINI_API_KEY),
    authEnabled: Boolean(value.SESSION_SECRET),
  });
}
