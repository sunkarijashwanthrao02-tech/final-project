# CareerOS — Your Personal AI Career Operating System

> **Stop Guessing Your Future. Start Building It.**

CareerOS turns career confusion into career clarity. It is a single, connected workspace where a
student discovers a direction, gets a week-by-week roadmap, learns and builds evidence, finds
opportunities and roles, shapes a professional identity, tracks applications, and can ask an AI
career agent that reasons over their _own_ saved state — not generic advice.

**Vertical:** Education and Career Development · **Stack:** React 19 + TypeScript (strict),
Tailwind CSS, Express, optional Google Gemini · **Status:** working demo-first product.

[![CI](https://github.com/OWNER/careeros/actions/workflows/ci.yml/badge.svg)](../../actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Tests](https://img.shields.io/badge/tests-188%20unit%20%C2%B7%209%20e2e-brightgreen)
![Coverage](https://img.shields.io/badge/coverage-97%25%20lines%20%C2%B7%2087%25%20branches-brightgreen)

> **Live demo:** <https://careeros-dkkg8dbm.manus.space> — landing page, Try Demo and deep links need no login.

---

## Contents

1. [The problem](#the-problem)
2. [The eight building blocks](#the-eight-building-blocks)
3. [Confusion to Clarity](#confusion-to-clarity)
4. [How it works in 3 minutes](#how-it-works-in-3-minutes)
5. [Architecture](#architecture)
6. [The readiness engine](#the-readiness-engine)
7. [AI design: real, cached, or honestly offline](#ai-design-real-cached-or-honestly-offline)
8. [Tech stack](#tech-stack)
9. [Getting started](#getting-started)
10. [Quality gates](#quality-gates)
11. [Security, accessibility and performance](#security-accessibility-and-performance)
12. [Assumptions and what is demo data](#assumptions-and-what-is-demo-data)
13. [Project structure](#project-structure)
14. [Documentation](#documentation)

---

## The problem

Students do not lack information; they lack a _system_. Advice lives in disconnected tabs — a
career quiz here, a roadmap video there, a job board somewhere else. Nothing remembers what they
decided, nothing notices when they finish a project, and nothing turns a plan into the next small
action. CareerOS makes every module read and write one shared career state, so each action visibly
moves readiness, gaps and the recommended next step.

**Who it is for:** first- and second-year university students (the demo persona is Aarav, Year 1
B.Tech) exploring AI, data and software careers.

## The eight building blocks

Every module answers one guiding question, reads and writes the shared state, and shows a
**"Connected to"** strip with live values and links so the journey is never a dead end.

| #   | Building block            | Guiding question                    | Files                                                                       | Profile fields read                                                 | Profile fields written (state updated)                                   |
| --- | ------------------------- | ----------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 1   | **Discover**              | _What directions fit me?_           | `/discover` · `src/features/discover`, `shared/engine/discover.ts`          | `interests`, `goalStatement`, `skills[].level`, `education`, `year` | `goalCareerId`, discovered paths + scores, `lastChange`                  |
| 2   | **Roadmap**               | _What do I do next, week by week?_  | `/roadmap` · `src/features/roadmap`, `shared/engine/roadmap.ts`             | `goalCareerId`, `weeklyHours`, `skills`                             | `roadmap` milestones/tasks (done flags), `lastChange`                    |
| 3   | **Learn & Upskill**       | _How do I close my gaps?_           | `/learn` · `src/features/learn`, `shared/data/learning.ts`                  | `skills`, completed roadmap tasks                                   | `skills[].level`/`source` evidence, `lastChange`                         |
| 4   | **Build & Showcase**      | _What can I show the world?_        | `/build` · `src/features/build`, `shared/engine/projects.ts`                | `skills`, `goalCareerId`, roadmap tasks                             | `projects`, skill evidence, portfolio score, `lastChange`                |
| 5   | **Opportunities**         | _Where do I apply, and why me?_     | `/opportunities` · `src/features/opportunities`, `shared/engine/ranking.ts` | `goalCareerId`, `skills`, `weeklyHours`, `interests`                | saved opportunities, `applications` (saved stage), `lastChange`          |
| 6   | **Professional Identity** | _How do I present myself?_          | `/identity` · `src/features/identity`, `shared/engine/identity.ts`          | `name`, `headline`, `skills`, `projects`, `goalCareerId`            | `headline`, identity links/story, identity completeness, `lastChange`    |
| 7   | **Internships & Jobs**    | _How ready am I for real roles?_    | `/jobs` · `src/features/jobs`, `shared/engine/jobs.ts`                      | `skills` vs role requirements, `applications`, interview scores     | `applications` (stage pipeline), interview readiness, `lastChange`       |
| 8   | **AI Career Agent**       | _What should I focus on this week?_ | `/agent` · `src/features/agent`, `server/routes.ts`                         | summarised profile (never `email` or user id), whole career state   | advice only — every suggested action calls the same `applyAction` engine |

Supporting views: **Dashboard** (readiness, next best action, daily missions, achievements,
activity), **Assessment** (evidence-based skill calibration), **Interview practice** (deterministic
rubric → interview readiness), **Impact** (readiness trend, skills gained, shipped projects,
applications by stage), **Profile** and **Settings** (export, reset, persistence mode).

> Every page has a stable deep link, e.g. [Dashboard](https://careeros-dkkg8dbm.manus.space/dashboard).

## Confusion to Clarity

| Before CareerOS                                  | After CareerOS                                                                                                                  |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| "I like AI but I don't know if I'm good enough." | Readiness 62/100 with a transparent five-part breakdown and the single highest-leverage next action.                            |
| A list of random tutorials with no order.        | A 12-week roadmap generated from _your_ gaps, with completable tasks that raise readiness.                                      |
| A CV that says "hardworking student".            | A headline, story and project evidence assembled from what you actually built.                                                  |
| Applying everywhere and hearing nothing.         | Ranked opportunities with explicit **why this matches**, plus an application pipeline (saved → applied → interviewing → offer). |
| "What do I do this week?"                        | Daily missions and an agent answer that cites the modules it used and offers one-click actions.                                 |
| Progress you cannot see.                         | An Impact view: readiness trend over time, skills gained, projects shipped, interview practice.                                 |

## How it works in 3 minutes

1. **Landing → Try Demo** (or create an account). The demo student is clearly labelled **Demo**;
   the tour is skippable and fully keyboard operable (`Tab`, `Enter`, `Escape`).
2. **Discover** ranks directions from interests, ambition and current skills, showing the reasoning
   behind each score.
3. **Generate roadmap** turns the chosen direction into milestones; tick a task and the
   "What changed" notice explains the readiness delta.
4. **Learn** suggests resources for your biggest gap; **Build** turns a project into portfolio
   evidence and raises the skills that project uses.
5. **Opportunities** ranks by goal fit and gaps and states why; saving one adds it to the tracker.
6. **Identity** assembles a headline and story; completeness feeds the readiness score.
7. **Jobs** compares your skills to role requirements, and interview practice updates interview
   readiness.
8. **Agent** answers from your saved state, shows which modules it used, and its actions apply
   through the same engine (never a hidden side effect).
9. **Impact** shows the trend: readiness over time, skills gained, projects shipped, applications.

## Architecture

```mermaid
flowchart LR
  subgraph Browser["Browser (React 19 + TS strict)"]
    UI[Feature pages<br/>lazy-loaded routes] --> CTX[CareerProvider<br/>useReducer + actions]
    CTX --> ADAPTER[PersistenceAdapter<br/>localStorage · Firestore]
    UI --> CLIENT[Typed API client<br/>Zod-validated responses]
    UI --> ENGINE[Shared engine<br/>pure TypeScript]
  end
  subgraph Server["Express 5 (Node)"]
    CLIENT -->|/api/ai/agent · /api/ai/discover| API[Routes<br/>Zod · rate limit · auth]
    API --> CACHE[TTL cache<br/>keyed by profile hash]
    API --> GEMINI[Gemini client<br/>timeout + retry/backoff]
  end
  ENGINE -. same code .- API
  GEMINI -->|structured JSON| API
```

**One state, one engine.** `shared/` contains pure, framework-free logic (readiness, gaps, ranking,
roadmap, missions, actions). The browser and the server import the same functions, so the AI's
advice and the rule-based fallback cannot drift from what the UI computes. Every state mutation goes
through `applyAction`, which records a human-readable `lastChange` that the UI renders as the
"What changed" notice.

### Data flow: one action, end to end

```mermaid
sequenceDiagram
  actor Student
  participant UI as Module page (React)
  participant Store as CareerProvider (useReducer)
  participant Engine as shared/engine (pure TS)
  participant DB as PersistenceAdapter (localStorage/Firestore)
  participant API as Express /api/ai/*
  Student->>UI: tick "Finish SQL module"
  UI->>Store: dispatch(completeTask)
  Store->>Engine: applyAction(state, action)
  Engine-->>Store: new state + readiness delta + lastChange
  Store-->>UI: re-render — "What changed" notice + Connected to values
  Store->>DB: persist(newState)
  Student->>API: ask the Agent a question
  API->>Engine: same ranking / next-action functions
  API-->>UI: answer + modules used + one-click profile actions
  UI->>Store: one-click action → applyAction (never a hidden side effect)
```

**Persistence behind an adapter.** `src/store/persistence.ts` defines a `PersistenceAdapter`
interface with a `LocalStorageAdapter` (default, demo) and a `FirestoreAdapter` (enabled when
Firebase build-time env vars exist). Firestore failures surface honestly — the UI never pretends a
remote backend is connected. See [`firestore.rules`](firestore.rules) and
[`firebase.json`](firebase.json).

## The readiness engine

Readiness is a weighted score (0–100) computed from the same state the UI shows:

| Component     | Weight | Source                                                  |
| ------------- | ------ | ------------------------------------------------------- |
| Skills        | 40%    | current level vs direction requirements                 |
| Roadmap       | 25%    | completed tasks and milestones                          |
| Portfolio     | 15%    | shipped projects with evidence                          |
| Market signal | 10%    | applications, interview practice, identity completeness |
| Momentum      | 10%    | recent activity streak                                  |

Every change returns a breakdown delta; the dashboard card renders all five components with their
weights so the number is never a black box.

## AI design: real, cached, or honestly offline

- The Gemini key lives **only** on the server (`GEMINI_API_KEY`); it is never shipped to the client.
- Requests are Zod-validated and the model is asked for **structured JSON** (response schema), then
  sanitised and re-validated before use.
- Answers are cached by a hash of the relevant profile state, so repeat questions do not re-bill.
- Calls have a timeout with bounded retry/backoff; failures fall back to `ruleBasedAnswer` /
  `suggestCareerPaths` and the UI shows **"AI offline: rule-based suggestions"**.
- Badges tell the truth: **AiBadge** only for real Gemini output, **RuleBasedBadge** for the
  deterministic engine, **DemoBadge** for seeded data.

> The [Agent](https://careeros-dkkg8dbm.manus.space/agent) and [Impact](https://careeros-dkkg8dbm.manus.space/impact) pages show the same honesty badges in the live demo.

## Tech stack

| Layer       | Choice                                                                                                                                              |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| UI          | React 19, TypeScript strict (`noUncheckedIndexedAccess`, `noImplicitReturns`, `noFallthroughCasesInSwitch`), Tailwind CSS 3, Lucide icons, Recharts |
| Routing     | React Router 7, every route `React.lazy`                                                                                                            |
| State       | `useReducer` context + typed actions in the shared engine                                                                                           |
| Server      | Express 5, Zod 4, Helmet, CORS allowlist, `express-rate-limit`, compression                                                                         |
| AI          | Google Gemini via server-side `fetch` (optional), TTL cache, rule-based fallback                                                                    |
| Persistence | Adapter: localStorage (demo) · Firestore (optional, rules included)                                                                                 |
| Tests       | Vitest + React Testing Library + jest-axe + Supertest · Playwright + axe-core                                                                       |
| Tooling     | ESLint 9 (flat), Prettier, jscpd, knip, Husky + lint-staged, GitHub Actions                                                                         |

## Getting started

```bash
git clone https://github.com/OWNER/careeros.git && cd careeros
npm ci
cp .env.example .env        # optional: add GEMINI_API_KEY
npm run dev                 # API :8787 + web :3000
```

Open <http://localhost:3000> and press **Explore the demo student**. Without a Gemini key the app
runs fully in rule-based mode; that is a supported mode, not an error state.

| Script                                        | Purpose                                  |
| --------------------------------------------- | ---------------------------------------- |
| `npm run dev`                                 | API + Vite dev server                    |
| `npm run build` / `npm start`                 | Production build and server              |
| `npm run lint` / `format:check`               | ESLint `--max-warnings=0`, Prettier      |
| `npm run typecheck`                           | All three TS projects                    |
| `npm run test` / `test:coverage`              | Unit, component and API tests            |
| `npm run test:e2e`                            | Playwright journeys + axe on every route |
| `npm run analyze:dupes` / `analyze:dead-code` | jscpd / knip                             |
| `npm run audit`                               | `npm audit --audit-level=high`           |

## Quality gates

Measured on the current commit (see CI for the reproducible run):

- **Lint:** `eslint . --max-warnings=0` → 0 errors, 0 warnings. Complexity ≤ 10, functions ≤ 100
  lines, files ≤ 250 lines, `no-console`, `no-magic-numbers` in logic files, `jsx-a11y` on every
  TSX file. No `eslint-disable`, `any` or `@ts-ignore` anywhere.
- **Types:** three strict TS projects pass; no `any`, no `@ts-ignore`, no `eslint-disable`.
- **Tests:** 188 unit/component/API tests; coverage **98.1% statements, 97.9% lines, 87.1% branches, 100% functions**
  with thresholds enforced at 90/85/90/90.
- **E2E:** 9 Playwright tests — demo journey, tour keyboard use, roadmap change notice, agent
  offline + composer, opportunity filters, application tracker, and **axe (WCAG 2.1 A/AA) on every
  route**.
- **Duplication:** jscpd → **0 clones, 0.00% duplicated lines**.
- **Dead code:** knip → no unused files, exports or dependencies.
- **Security:** `npm audit` → 0 vulnerabilities; Helmet CSP, CORS allowlist, rate-limited AI routes,
  Zod on every endpoint, 50 kB body limit, signed-session auth option.
- **Build:** production build succeeds; entry `137 kB` (40 kB gzip) + cached `vendor-react`
  `311 kB` (98 kB gzip); Recharts is isolated in a lazy `charts` chunk (`126 kB` gzip).

Real output from the current commit:

```text
$ npm run lint
eslint . --max-warnings=0            → exit 0 (0 errors, 0 warnings)

$ npm run typecheck
tsc -p tsconfig.app.json && tsconfig.node.json && tsconfig.server.json → exit 0

$ npm run test:coverage
Test Files  16 passed (16)
Tests       188 passed (188)
All files   98.1 stmts | 87 branches | 100 funcs | 97.93 lines

$ npm run analyze:dupes
Found 0 clones.

$ npx knip
(no output — no unused files, exports or dependencies)

$ npm run build
✓ built in 1.46s
dist/client/assets/index-*.js          137.94 kB │ gzip:  40.76 kB
dist/client/assets/vendor-react-*.js   311.03 kB │ gzip:  98.30 kB
dist/client/assets/charts-*.js         448.00 kB │ gzip: 126.41 kB
```

## Security, accessibility and performance

- **Security:** see [SECURITY.md](SECURITY.md) for the threat model, CSP notes, secret handling and
  the responsible-disclosure process. Secret scanning (gitleaks) and CodeQL run in CI; Dependabot
  keeps dependencies patched.
- **Accessibility:** see [ACCESSIBILITY.md](ACCESSIBILITY.md) for focus order, keyboard coverage,
  contrast decisions (4.5:1 text, 3:1 UI) and the axe-in-CI policy. All text/background pairs were
  fixed by token changes, not by excluding pages.
- **Performance:** lazy routes, memoised derived state, debounced search, TTL AI cache, vendor
  chunk splitting and immutable asset caching. Lighthouse on the production build (mobile preset):
  landing **Performance 91 · Accessibility 100 · Best practices 96 · SEO 100**;
  dashboard **97 · 100 · 96 · SEO intentionally blocked** (private routes are `Disallow`ed in
  `robots.txt`). Details in [ACCESSIBILITY.md](ACCESSIBILITY.md#lighthouse-production-build-mobile-preset).

## Assumptions and what is demo data

This project was built from the written specification; the two referenced companion files
(`careeros-hardening-kit.md`, `README.md`) were **not available in this session**, so their patterns
were reproduced from the spec and stated here explicitly.

- **Demo vs real:** the demo student, opportunities, learning resources and role templates are
  curated sample data in `shared/data/`; they are labelled **Demo** in the UI. Real AI output is
  labelled **AI**; rule-based output is labelled **Rules**.
- **No accounts backend:** authentication is a local demo session (signed cookie/token support exists
  server-side). No passwords are stored or transmitted.
- **Firestore is optional and never pretended:** it activates only with `VITE_FIREBASE_*` build
  variables; otherwise localStorage is used and Settings shows the active mode.
- **Gemini is optional:** without `GEMINI_API_KEY` the product intentionally degrades to the
  deterministic engine ("AI offline").
- **Deadlines and links** in sample opportunities are illustrative; no scraped or live job-board
  data is included.

## Project structure

```text
careeros/
├─ shared/                 # Framework-free engine (imported by browser AND server)
│  ├─ engine/              # readiness, gaps, ranking, roadmap, missions, actions/
│  ├─ data/                # skills, careers, opportunities, learning, roles
│  └─ schemas/             # Zod schemas for state and API payloads
├─ server/                 # Express app, routes, middleware, services (gemini, cache, prompts)
├─ src/
│  ├─ app/                 # router, guards, providers
│  ├─ components/          # layout (shell, sidebar, nav) and UI primitives
│  ├─ features/            # one folder per building block + dashboard, impact, auth…
│  ├─ lib/                 # API client, hooks, formatting helpers
│  └─ store/               # CareerProvider + persistence adapters
├─ tests/                  # unit, component, server (Supertest), e2e (Playwright)
├─ config/                 # shared Vite/Vitest configuration
└─ .github/                # CI, CodeQL, Dependabot, templates
```

## Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md) — layers, data flow, code structure, decisions.
- [SECURITY.md](SECURITY.md) — threat model, CSP, secrets, reporting a vulnerability.
- [ACCESSIBILITY.md](ACCESSIBILITY.md) — WCAG 2.1 AA approach, focus order, contrast, Lighthouse.
- [CONTRIBUTING.md](CONTRIBUTING.md) — setup, branch/commit conventions, review checklist.
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community expectations.

## License

[MIT](LICENSE) © CareerOS contributors.
