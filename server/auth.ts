import { createHmac, timingSafeEqual } from 'node:crypto';
import type { RequestHandler } from 'express';
import { unauthorized } from './errors';

interface SessionPayload {
  readonly sub: string;
  readonly exp: number;
}

const encode = (value: string): string => Buffer.from(value, 'utf8').toString('base64url');

const signatureFor = (payload: string, secret: string): string =>
  createHmac('sha256', secret).update(payload).digest('base64url');

/** Signs a short-lived session token for a user id. */
export function signSession(
  userId: string,
  secret: string,
  ttlSeconds: number,
  nowMs: number = Date.now(),
): { token: string; expiresAt: number } {
  const expiresAt = Math.floor(nowMs / 1000) + ttlSeconds;
  const payload = encode(JSON.stringify({ sub: userId, exp: expiresAt } satisfies SessionPayload));
  return { token: `${payload}.${signatureFor(payload, secret)}`, expiresAt };
}

/** Verifies signature and expiry; returns the user id or null. */
export function verifySession(
  token: string,
  secret: string,
  nowMs: number = Date.now(),
): string | null {
  const [payload, signature] = token.split('.');
  if (!payload || !signature) {
    return null;
  }
  const expected = signatureFor(payload, secret);
  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as SessionPayload;
    if (typeof parsed.sub !== 'string' || typeof parsed.exp !== 'number') {
      return null;
    }
    return parsed.exp * 1000 > nowMs ? parsed.sub : null;
  } catch {
    return null;
  }
}

/**
 * Guards routes when a session secret is configured. Without a secret the app
 * runs in open demo mode, which is stated in the README and SECURITY.md.
 */
export function requireAuth(secret: string | undefined): RequestHandler {
  return (req, res, next) => {
    if (!secret) {
      next();
      return;
    }
    const header = req.header('authorization') ?? '';
    const token = header.startsWith('Bearer ') ? header.slice('Bearer '.length).trim() : '';
    const userId = token ? verifySession(token, secret) : null;
    if (!userId) {
      next(unauthorized());
      return;
    }
    res.locals.userId = userId;
    next();
  };
}
