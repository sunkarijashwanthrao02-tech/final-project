# Accessibility

CareerOS targets **WCAG 2.1 level AA**. Accessibility is verified automatically on every route in
CI (axe-core in Playwright) and manually for keyboard-only flows.

## Audit results (current commit)

| Check                                                 | Scope                                                         | Result                            |
| ----------------------------------------------------- | ------------------------------------------------------------- | --------------------------------- |
| axe-core (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`) | All 17 routes, demo session, desktop viewport, reduced motion | **0 violations**                  |
| axe-core                                              | Landing (public), not-found                                   | **0 violations**                  |
| Lighthouse Accessibility                              | Landing (production build, mobile)                            | **100**                           |
| Lighthouse Accessibility                              | Dashboard (production build, mobile)                          | **100**                           |
| Keyboard-only walkthrough                             | Tour, sidebar, dialogs, tracker, agent composer, charts       | Pass (see below)                  |
| Contrast audit                                        | All text/background pairs                                     | ≥ 4.5:1 text, ≥ 3:1 UI components |

### Lighthouse (production build, mobile preset)

| Page          | Performance | Accessibility | Best practices | SEO     |
| ------------- | ----------- | ------------- | -------------- | ------- |
| `/` (landing) | 91          | **100**       | 96             | **100** |
| `/dashboard`  | 97          | **100**       | 96             | 63¹     |

¹ Dashboard SEO is intentionally low: private app routes are `Disallow`ed in `robots.txt`, so
Lighthouse reports "page is blocked from indexing". This is the desired behaviour, not a defect.
The single Best-practices deduction (96) is a Chrome DevTools notice caused by Zod's caught
`Function('')` feature probe under our no-eval CSP (`script-src 'self'`). The CSP is working as
intended; allowing `'unsafe-eval'` to silence a diagnostic would weaken security, so we do not.

### Contrast fixes made (real token changes, not exclusions)

- `navy-400` was darkened from `#6a89ba` (3.29:1 on `navy-50`) to `#566f9e` (4.66:1), fixing
  metadata, dates, word counts, "match" labels and connected-module captions across 12 routes.
- Dark surfaces (sidebar, mobile menu, readiness card, landing footer) now use `navy-300`
  (≥ 7.7:1) instead of `navy-400`.
- The sidebar progress caption duplicates the visible label; it is hidden visually (`hideLabel`)
  while keeping `aria-label`, so the dark panel no longer renders low-contrast navy text.
- Completed roadmap tasks no longer use `opacity-70` (which reduced text contrast to ~3:1); they use
  a `navy-50` background plus line-through instead.
- Landing module step numbers moved from `navy-400` to `navy-500` on white cards.

## Keyboard support

| Flow               | Keys                                                    | Behaviour                                                                                  |
| ------------------ | ------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Skip link          | `Tab` (first stop) → `Enter`                            | Jumps to `#main` on every layout                                                           |
| 3-minute tour      | `Tab` / `Shift+Tab`, `Enter`, `Escape`                  | Focus trapped in the dialog; Escape and "Skip tour" close it; focus returns to the trigger |
| Sidebar navigation | `Tab`, `Enter`                                          | Real links with `aria-current="page"` on the active route                                  |
| Mobile menu        | `Enter` to open, `Escape` to close                      | Dialog semantics with backdrop label                                                       |
| Roadmap tasks      | `Space`                                                 | Native checkbox toggles; announcement via the "What changed" live region                   |
| Application dialog | `Tab` cycles fields → "Add to tracker"; `Escape` closes | Focus moves to the first field on open                                                     |
| Application stage  | Arrow keys in native `<select>`                         | Stage changes announce the updated tracker                                                 |
| Agent composer     | Type → `Enter` (or "Send question")                     | `Shift+Enter` not required; button is labelled                                             |
| Charts             | `Tab` to the chart, arrow keys to inspect points        | Recharts accessibility layer provides a data table/list fallback                           |

### Focus order notes

- Layout order is **Skip link → header/brand → primary navigation → main content → footer**.
- On authenticated pages: sidebar (journey sections in order 1–8, then Practice, Account) precedes
  `<main>`, matching the visual column order.
- Modal focus is trapped; background content is `inert`/hidden from the tab order while open.
- The "What changed" notice is a `role="status"` region (implicit polite live region) labelled
  "What changed", so score updates are announced without stealing focus.
- Charts are supplementary; every chart has a text summary and a table/list alternative in the
  accessibility layer, so screen-reader users do not depend on canvas/SVG traversal.

## Semantics and labels

- One `<h1>` per page (via `PageHeader`); sections use `<h2>`/`<h3>` in order.
- Every form control has a programmatic label (`<label for>` or `aria-label`); errors use
  `aria-describedby` + `aria-invalid`.
- Icon-only buttons have accessible names; decorative icons are `aria-hidden`.
- Status is never conveyed by colour alone (badges include text: "AI", "Rules", "Demo").
- Progress uses `role="progressbar"` with `aria-valuenow/min/max` and a text label.
- Reduced motion is respected: Playwright runs with `reducedMotion: 'reduce'` and animations are
  CSS-only transitions that collapse to instant states.

## Testing policy

- `tests/e2e/app.spec.ts` runs axe on the landing page, the not-found page and every app route with
  the same session, so regressions fail CI.
- `tests/unit/*.test.tsx` uses `jest-axe` for component-level checks (tour dialog, forms, panels).
- Contrast is enforced by design tokens; new colours must be added to `tailwind.config.ts` and
  checked against both `navy-50` (light) and `navy-950` (dark) backgrounds.
- CI fails on any axe violation; there are no page exclusions.
