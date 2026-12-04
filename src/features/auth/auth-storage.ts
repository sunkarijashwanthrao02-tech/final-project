const ACCOUNTS_KEY = 'careeros.accounts.v1';
const SESSION_KEY = 'careeros.session.v1';
const PBKDF2_ITERATIONS = 120_000;
const MAX_ACCOUNTS = 20;

export interface Session {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly demo: boolean;
  readonly at: string;
}

interface Account {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly salt: string;
  readonly hash: string;
  readonly createdAt: string;
}

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

const toBase64 = (bytes: ArrayBuffer | Uint8Array): string =>
  btoa(String.fromCharCode(...new Uint8Array(bytes instanceof Uint8Array ? bytes.buffer : bytes)));

const fromBase64 = (value: string): Uint8Array =>
  Uint8Array.from(atob(value), (character) => character.charCodeAt(0));

async function derive(password: string, salt: Uint8Array): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: salt as BufferSource, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    key,
    256,
  );
  return toBase64(bits);
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let mismatch = 0;
  for (let index = 0; index < a.length; index += 1) {
    mismatch |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return mismatch === 0;
}

function readJson<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new AuthError('Browser storage is unavailable. Enable it to create an account.');
  }
}

const readAccounts = (): Account[] => {
  const value = readJson<unknown>(ACCOUNTS_KEY);
  return Array.isArray(value) ? (value as Account[]) : [];
};

const normalizeEmail = (email: string): string => email.trim().toLowerCase();

/** Creates a local demo account. Passwords are hashed, never stored in plain text. */
export async function registerAccount(
  name: string,
  email: string,
  password: string,
): Promise<Session> {
  const accounts = readAccounts();
  const normalized = normalizeEmail(email);
  if (accounts.length >= MAX_ACCOUNTS) {
    throw new AuthError('This demo browser already has the maximum number of accounts.');
  }
  if (accounts.some((account) => account.email === normalized)) {
    throw new AuthError('An account with this email already exists. Try signing in.');
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(password, salt);
  const id = `user_${crypto.randomUUID()}`;
  const account: Account = {
    id,
    name: name.trim(),
    email: normalized,
    salt: toBase64(salt),
    hash,
    createdAt: new Date().toISOString(),
  };
  writeJson(ACCOUNTS_KEY, [...accounts, account]);
  const session: Session = {
    id,
    name: account.name,
    email: normalized,
    demo: false,
    at: account.createdAt,
  };
  writeSession(session);
  return session;
}

/** Verifies a local account and starts a session. */
export async function loginAccount(email: string, password: string): Promise<Session> {
  const normalized = normalizeEmail(email);
  const account = readAccounts().find((candidate) => candidate.email === normalized);
  if (!account) {
    throw new AuthError('No account found for that email on this device.');
  }
  const hash = await derive(password, fromBase64(account.salt));
  if (!safeEqual(hash, account.hash)) {
    throw new AuthError('That password does not match this account.');
  }
  const session: Session = {
    id: account.id,
    name: account.name,
    email: account.email,
    demo: false,
    at: account.createdAt,
  };
  writeSession(session);
  return session;
}

/** Persists the active session. */
export function writeSession(session: Session): void {
  writeJson(SESSION_KEY, session);
}

/** Reads the active session, validating its minimal shape. */
export function readSession(): Session | null {
  const value = readJson<Session>(SESSION_KEY);
  if (!value || typeof value.id !== 'string' || typeof value.name !== 'string') {
    return null;
  }
  return value;
}

/** Clears the active session without deleting local accounts. */
export function clearSession(): void {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Nothing to clear when storage is unavailable.
  }
}
