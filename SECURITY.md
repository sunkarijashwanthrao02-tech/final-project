# Security Policy

## Supported versions

| Version      | Supported |
| ------------ | --------- |
| `main` (1.x) | ✅        |

## Reporting a vulnerability

Please **do not open a public issue** for security problems. Use GitHub's private
[Report a vulnerability](../../security/advisories/new) flow (Security → Advisories → Report a
vulnerability), or email the maintainers listed in `package.json` if private advisories are
unavailable. Include:

- affected route/component and version/commit,
- reproduction steps or a proof of concept,
- impact assessment (data, availability, privilege).

We aim to acknowledge within **3 business days**, provide a remediation plan within **10 days**, and
credit reporters in the advisory unless they prefer otherwise. Please give us 90 days before public
disclosure.

## Threat model

CareerOS is a client-heavy learning product with a small, stateless API. The assets worth protecting
are the **Gemini API key**, the user's career data, and the integrity of AI advice.

| #   | Threat                         | Vector                                                           | Mitigation (where)                                                                                                                                                                                                |
| --- | ------------------------------ | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| T1  | API key exfiltration           | Key shipped in bundle or logged                                  | Key read only in `server/config.ts`; no `VITE_` prefix; logger redacts; `.env*` git-ignored; gitleaks in CI                                                                                                       |
| T2  | Prompt injection / model abuse | User text embedded in prompts, asks model to ignore instructions | Server builds prompts (`server/services/prompts.ts`); output is Zod-validated and sanitised; model output is rendered as text (React escapes); deterministic engine remains the source of truth for state changes |
| T3  | AI cost abuse                  | Unauthenticated bursts of `/api/ai/*`                            | `express-rate-limit` per IP on AI routes; TTL cache keyed by profile hash; 50 kB body cap; optional signed-session requirement                                                                                    |
| T4  | Forged sessions                | Client-crafted token                                             | HMAC-signed tokens (`signSession`) with expiry; secret from env; constant-time comparison                                                                                                                         |
| T5  | Cross-site scripting           | User-supplied names/links rendered as HTML                       | No `dangerouslySetInnerHTML`; React escaping; links sanitised/validated; strict CSP (`script-src 'self'`)                                                                                                         |
| T6  | Cross-origin data theft        | Malicious site calling the API                                   | CORS allowlist (`CORS_ORIGINS`), methods restricted to GET/POST, credentials not enabled                                                                                                                          |
| T7  | Clickjacking / sniffing        | Framing, MIME confusion                                          | Helmet: `frame-ancestors 'none'`, `X-Content-Type-Options`, HSTS in production, strict referrer policy                                                                                                            |
| T8  | Mass assignment / bad input    | Oversized or malformed JSON                                      | Zod schemas on every endpoint (`shared/schemas`), `express.json({ limit: '50kb', strict: true })`, unknown keys rejected                                                                                          |
| T9  | Information leakage via errors | Stack traces to client                                           | Central `AppError` with `ERROR_CODES`; clients get one generic shape `{ error: { code, message, requestId } }`; details logged server-side only                                                                   |
| T10 | Data loss on device            | Cleared storage                                                  | Versioned localStorage keys + JSON.parse guard; export/import JSON in Settings                                                                                                                                    |
| T11 | Multi-tenant Firestore reads   | User reads another user's document                               | `firestore.rules` restrict each document to `request.auth.uid`; unauthenticated access denied                                                                                                                     |
| T12 | Supply chain                   | Malicious dependency                                             | `npm ci` lockfile, Dependabot, `npm audit` in CI, minimal dependency surface                                                                                                                                      |

### Content Security Policy

`server/app.ts` sets a strict CSP:

- `script-src 'self'` — no inline scripts, no `eval`.
- `style-src 'self'` in production. Inline **style attributes** are allowed via `style-src-attr`
  because React/Recharts set geometry through the `style` prop. Development additionally allows
  inline `<style>` elements because Vite injects CSS at runtime.
- `img-src 'self' data: https:`, `font-src 'self' data:`, `connect-src 'self'`,
  `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`.
- `frame-ancestors 'self' https://manus.im https://*.manus.im https://*.manus.computer` — the
  product must render inside the Manus Preview iframe, so framing is limited to Manus surfaces
  rather than disabled. `X-Frame-Options` is omitted for the same reason.

### Logging and data minimisation

The server logs structured JSON with a request id, method, path, status and duration. It does not log
request bodies, tokens, emails or AI prompts/answers. AI cache keys are SHA-256 hashes of profile
summaries, not raw personal data.

### Demo authentication

Without `SESSION_SECRET` the API runs in explicit **demo mode** (`"auth":"demo mode"` in the startup
log) and `/api/session` returns `{ token: null }`. This is documented in the UI and README; it is
not presented as production authentication. Production deployments should set `SESSION_SECRET` and
front the app with a real identity provider.

## Dependency and secret hygiene

- `npm audit --audit-level=high` must report 0 vulnerabilities (enforced in CI).
- GitHub secret scanning + gitleaks run on every push and pull request.
- CodeQL runs on push, PR and weekly schedule.
- Dependabot opens weekly grouped PRs for npm and GitHub Actions.
- Never commit `.env`; use `.env.example` as the contract.
