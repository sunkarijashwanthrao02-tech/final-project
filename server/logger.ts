type Level = 'info' | 'warn' | 'error';
type Fields = Readonly<Record<string, string | number | boolean | undefined>>;

const SENSITIVE_KEY = /(token|secret|key|authorization|password|email|cookie)/i;

const redact = (fields: Fields): Record<string, string | number | boolean> => {
  const clean: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined) {
      continue;
    }
    clean[key] = SENSITIVE_KEY.test(key) ? '[redacted]' : value;
  }
  return clean;
};

const write = (level: Level, event: string, fields: Fields): void => {
  const line = JSON.stringify({
    level,
    time: new Date().toISOString(),
    event,
    ...redact(fields),
  });
  const stream = level === 'error' ? process.stderr : process.stdout;
  stream.write(`${line}\n`);
};

export interface Logger {
  info(event: string, fields?: Fields): void;
  warn(event: string, fields?: Fields): void;
  error(event: string, fields?: Fields): void;
}

/** Minimal JSON logger. Never accepts request bodies or headers. */
export const logger: Logger = {
  info: (event, fields = {}) => write('info', event, fields),
  warn: (event, fields = {}) => write('warn', event, fields),
  error: (event, fields = {}) => write('error', event, fields),
};

/** A silent logger for tests. */
export const silentLogger: Logger = {
  info: () => undefined,
  warn: () => undefined,
  error: () => undefined,
};
