import { createApp } from './app';
import { loadConfig } from './config';
import { logger } from './logger';
import { createGeminiClient } from './services/gemini';

const config = loadConfig();
const gemini =
  config.aiEnabled && config.geminiApiKey
    ? createGeminiClient({
        apiKey: config.geminiApiKey,
        model: config.geminiModel,
        timeoutMs: config.aiTimeoutMs,
      })
    : null;

const app = createApp({ config, gemini });
const server = app.listen(config.port, () => {
  logger.info('server.started', {
    port: config.port,
    env: config.env,
    ai: config.aiEnabled ? 'gemini' : 'rule-based fallback',
    auth: config.authEnabled ? 'session tokens required' : 'demo mode',
  });
});

const shutdown = (signal: string): void => {
  logger.info('server.stopping', { signal });
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
