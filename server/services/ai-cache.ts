import { createHash } from 'node:crypto';

interface CacheEntry<T> {
  readonly value: T;
  readonly expiresAt: number;
}

/** Bounded TTL cache with least-recently-inserted eviction. */
export class TtlCache<T> {
  private readonly store = new Map<string, CacheEntry<T>>();

  constructor(
    private readonly ttlMs: number,
    private readonly maxEntries = 200,
  ) {}

  get(key: string, nowMs: number = Date.now()): T | undefined {
    const entry = this.store.get(key);
    if (!entry) {
      return undefined;
    }
    if (entry.expiresAt <= nowMs) {
      this.store.delete(key);
      return undefined;
    }
    return entry.value;
  }

  set(key: string, value: T, nowMs: number = Date.now()): void {
    if (this.ttlMs <= 0) {
      return;
    }
    if (this.store.size >= this.maxEntries) {
      const oldest = this.store.keys().next();
      if (!oldest.done) {
        this.store.delete(oldest.value);
      }
    }
    this.store.set(key, { value, expiresAt: nowMs + this.ttlMs });
  }

  get size(): number {
    return this.store.size;
  }

  clear(): void {
    this.store.clear();
  }
}

/** Stable cache key for a validated request payload. */
export function cacheKey(scope: string, payload: unknown): string {
  return createHash('sha256').update(scope).update(JSON.stringify(payload)).digest('hex');
}
