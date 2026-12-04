# Architecture

CareerOS is a connected product, not eight separate demos. This document explains the layers, the
data flow, and the rules that keep the codebase small and testable.

## Layers

```text
┌──────────────────────────────────────────────────────────────────────┐
│ Browser                                                              │
│  src/app        router, guards (RequireAuth, OnboardingGate)         │
│  src/features   one folder per building block (pages + components)   │
│  src/components layout shell, sidebar, nav, UI primitives            │
│  src/store      CareerProvider (useReducer) + persistence adapters   │
│  src/lib        typed API client, hooks, formatting                  │
└───────────────┬──────────────────────────────────────────────────────┘
                │ imports (type-safe, same functions)
┌───────────────▼──────────────────────────────────────────────────────┐
│ shared/  (framework-free, unit-tested in isolation)                  │
│  schemas/  Zod schemas for CareerState and every API payload         │
│  data/     skills, careers, opportunities, learning, role templates  │
│  engine/   readiness · gaps · ranking · roadmap · missions · actions │
└───────────────▲──────────────────────────────────────────────────────┘
                │ imports
┌───────────────┴──────────────────────────────────────────────────────┐
│ server/  Express 5                                                   │
│  app.ts     helmet/CSP · CORS · json 50 kB · routes · SPA fallback   │
│  routes.ts  /api/health · /api/session · /api/ai/{discover,agent}    │
│  services/  gemini client (timeout+retry) · TTL cache · prompts      │
│  errors.ts  AppError + one error envelope                            │
└──────────────────────────────────────────────────────────────────────┘
```

## Data flow

1. **Load.** `CareerProvider` reads a versioned snapshot through the active `PersistenceAdapter`
   (`localStorage` by default, Firestore when configured). The snapshot is Zod-validated; corrupt
   JSON is discarded and a fresh state is created instead of crashing.
2. **Act.** UI events call typed actions (`toggleTask`, `saveOpportunity`, `recordInterview`, …).
   Each action computes the next state with a pure engine function and passes through
   `applyAction`, which appends a `lastChange` entry (`{ at, title, entries[] }`).
3. **Show change.** The app shell renders `lastChange` as the "What changed" notice, so users see
   the causal link between an action and their readiness score.
4. **Persist.** The reducer result is written back through the adapter (debounced).
5. **Ask AI.** The client sends a compact profile summary and the question to `/api/ai/agent`. The
   server validates with Zod, checks the TTL cache (hash of profile summary), calls Gemini with a
   timeout and bounded retries, validates/sanitises the structured response, and falls back to
   `ruleBasedAnswer` on any failure. The response carries a `source` flag that drives the badge
   (`AI` vs `Rules`).

## Code structure (and why)

| Area                    | Rule                                                     | Rationale                                                                                   |
| ----------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `shared/engine`         | No React, no DOM, no I/O; pure functions only            | Reused by browser and server; trivially unit-testable; AI advice cannot drift from UI logic |
| `shared/engine/actions` | Every mutation returns a new state and a `lastChange`    | One audit trail for "What changed"; impossible to mutate silently                           |
| `shared/schemas`        | Zod is the single source of truth for shapes             | Runtime safety at the API boundary and when loading persisted state                         |
| `src/features/<block>`  | Page file + section components; split before 250 lines   | Reviewable files, clear ownership per building block                                        |
| `src/components/ui`     | Stateless primitives (Button, Badge, Modal, ProgressBar) | Consistent accessibility and styling                                                        |
| `src/store`             | Context + reducer + adapter                              | Swappable persistence without touching features                                             |
| `server/services`       | Pure-ish services with injected dependencies             | Handlers are tested with a fake Gemini client; no network in tests                          |

### Engine modules

- `readiness.ts` — five weighted components (skills 40, roadmap 25, portfolio 15, market 10,
  momentum 10) and a label band.
- `gaps.ts` — compares current skill levels to the direction's requirements; ranks gaps by impact.
- `discover.ts` — scores candidate directions from interests, ambition and existing skills.
- `roadmap.ts` — expands a direction into milestones/tasks with time estimates.
- `ranking.ts` — ranks opportunities by goal fit, skill overlap and deadline urgency, producing
  human-readable **reasons**.
- `jobs.ts` — role matches, skill-by-skill comparison, application stages.
- `missions.ts` — daily missions and achievements derived from real state.
- `next-action.ts` — the single highest-leverage next step, with a reason and CTA.
- `actions/` — state transitions (`roadmap`, `jobs`, `profile`, `projects`, `agent`).

## Key decisions

| Decision                           | Alternatives                  | Why                                                       |
| ---------------------------------- | ----------------------------- | --------------------------------------------------------- |
| Pure shared engine                 | Duplicate logic server/client | One behaviour, one test suite, AI and UI agree            |
| Adapter persistence                | Direct Firestore calls        | Demo works offline; remote backend is optional and honest |
| Rule-based fallback as first-class | Error screen when AI is down  | Product stays useful; badge states the truth              |
| TTL cache keyed by profile hash    | No cache / cache by question  | Saves cost while respecting state changes                 |
| Zod at every boundary              | Trusting TypeScript types     | Types vanish at runtime; inputs are hostile               |
| Lazy routes + vendor split         | One big bundle                | Fast first paint; charts only load where used             |
| Design-token contrast fixes        | Excluding pages in axe        | Real accessibility instead of suppressed findings         |

## Testing strategy

| Level     | Tool                  | Scope                                                                                |
| --------- | --------------------- | ------------------------------------------------------------------------------------ |
| Unit      | Vitest                | Engine functions, schemas, formatting, persistence adapters                          |
| Component | RTL + jest-axe        | Feature panels, forms, guards, context                                               |
| API       | Supertest             | Health, session, AI success/cache/rate-limit/timeout/error paths                     |
| E2E       | Playwright + axe-core | Demo journey, tour keyboard use, roadmap, agent, filters, tracker, axe on all routes |

Coverage thresholds (90 statements / 85 branches / 90 functions / 90 lines) are enforced in
`vitest.config.ts`; the current build exceeds them (98.1 / 87.1 / 100 / 97.9).

## Error handling

- Client: React error boundaries at the router level (`RouteErrorPage`) render a recoverable screen.
- API client: one `ApiError` shape parsed from `{ error: { code, message, requestId } }`; network and
  timeout failures map to user-safe messages.
- Server: `AppError` with stable codes; unexpected errors log details with the request id and return
  a generic message.
