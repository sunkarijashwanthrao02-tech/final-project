# Contributing to CareerOS

Thanks for helping students turn confusion into clarity. This guide keeps the codebase consistent
with the quality bar enforced in CI.

## Setup

```bash
npm ci
cp .env.example .env      # optional keys; everything works without them
npm run dev
```

Requirements: Node.js ≥ 20.11, npm ≥ 10. Playwright needs `npx playwright install chromium` once.

## Branch and commit conventions

- Branch from `main`: `feat/<topic>`, `fix/<topic>`, `docs/<topic>`, `test/<topic>`.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/):
  `feat(agent): cite modules used in answers`.
- Keep commits focused; do not mix refactors with behaviour changes.
- Husky runs `lint-staged` on commit (ESLint `--fix` + Prettier on staged files).

## Code conventions

- TypeScript strict; no `any`, `@ts-ignore` or `eslint-disable`. Fix the type or model it.
- Pure domain logic belongs in `shared/engine` (no React, no DOM) so the server can reuse it.
- One feature per folder under `src/features/<name>/`; split files before 250 lines and functions
  before 40 lines (220 for page components). Extract helpers rather than disabling rules.
- Put magic numbers in named constants (`shared/engine/constants.ts` or `src/constants.ts`).
- Every state change goes through `applyAction` so it produces a "What changed" notice.
- New UI text must pass WCAG 2.1 AA contrast (4.5:1 text, 3:1 UI). Use design tokens, not hex.
- Never label rule-based or demo output as AI.

## Definition of done

- [ ] Tests added for new logic (unit) and user journeys (E2E when the flow is user-facing).
- [ ] `npm run format:check && npm run lint && npm run typecheck && npm run test:coverage`
- [ ] `npm run test:e2e` (axe must pass on every touched route)
- [ ] `npm run analyze:dupes && npm run analyze:dead-code && npm run audit`
- [ ] Docs updated (README table, ARCHITECTURE, SECURITY, ACCESSIBILITY) when behaviour changes.
- [ ] No secrets, no user data in logs, no new `unsafe-inline` script sources.

## Pull request review checklist

1. Does the change keep the eight modules connected (reads/writes documented)?
2. Are error paths and empty states handled and tested?
3. Is accessibility preserved (focus order, labels, live regions, contrast)?
4. Are AI calls server-side, validated, cached and rate-limited?
5. Is the bundle impact acceptable (lazy-load heavy dependencies)?

## Reporting bugs and ideas

Use the issue templates in `.github/ISSUE_TEMPLATE`. Security issues must follow
[SECURITY.md](SECURITY.md), not the public tracker.

## Community

By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).
