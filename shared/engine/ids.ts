const ID_RADIX = 36;
const FALLBACK_ID_LENGTH = 10;

/** Creates a prefixed unique id, using the platform UUID generator when available. */
export function newId(prefix: string): string {
  const uuid =
    typeof globalThis.crypto?.randomUUID === 'function'
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(ID_RADIX)}-${Math.random().toString(ID_RADIX).slice(2, FALLBACK_ID_LENGTH)}`;
  return `${prefix}_${uuid}`;
}
