# Northfield Family Medicine — build progress

Concept: **Quiet Pulse** — bone paper, deep pine ink, one amber accent, ECG trace language.

- [x] Phase 0 — scaffold (Next 14 App Router, Tailwind tokens, strict TS, deps)
- [x] Phase 1 — design tokens, fonts, layout shell (header, footer, mobile bar, banner)
- [x] Phase 2 — the 10 motion components + page-specific motions
- [x] Phase 3 — data files + mock API (+ zod schemas, route handlers)
- [x] Phase 4 — home page
- [x] Phase 5 — all other routes (incl. 5 legal pages, 404, sitemap, robots, OG image)
- [x] Phase 6 — forms, booking flow, SEO, accessibility pass
- [x] Phase 7 — `npm run build` (exit 0, 53 routes), route smoke test, Prettier + tsc clean

## Notes

- 2026-12-03 — Tokens, fonts and shell done; concept documented at the top of `app/globals.css`.
- 2026-12-03 — Motion layer complete; Lenis/ScrollTrigger registered client-side once in `lib/gsap.ts`.
- 2026-12-03 — Mock API persists appointments only; DOB/member IDs stay in memory by design.
- 2026-12-03 — Home assembled and typechecked before any inner routes to catch component errors early.
- 2026-12-03 — All routes built, including legal placeholders, custom 404, sitemap, robots and OG image.
- 2026-12-03 — Forms wired to the mock API; booking confirmation adds a real .ics and can cancel by reference.
- 2026-12-03 — Build passed; unknown dynamic slugs return 404 (`dynamicParams = false`); all routes return 200.
- Open verification: Lighthouse/Core Web Vitals not measured; UI not visually reviewed in a browser.

## Master prompt 2 — Clinic AI agents (complete)

- [x] Phase 1 — Read the site, wrote `docs/AGENTS_PLAN.md` (routes, migrations, risks).
- [x] Phase 2 — DB types, deterministic seed, JSON demo store, Supabase migrations + RLS + adapter, `DATA_SOURCE`.
- [x] Phase 3 — Auth (4 demo logins, signed cookie, roles), dashboard shell (rail, clock, time travel, demo banner), Today page.
- [x] Phase 4 — Agent framework, approvals engine, outbox messaging with TCPA guard, inbound emergency path, AI seam, Inngest.
- [x] Phase 5 — 5 agents with pure rules + 72 Vitest cases (scheduler, journey, noshow, revenue, summary).
- [x] Phase 6 — `/platform` sales section (hub, 5 agent pages with demos, security, book-demo).
- [x] Phase 7 — Role gates, quiet hours, consent, idempotency, empty states, keyboard approvals, mobile rail.
- [x] Phase 8 — Build, typecheck, Vitest, Playwright approval flow.

Notes:
- 2026-12-03 — Marketing routes moved under `app/(site)/` so the dashboard has its own chrome.
- 2026-12-03 — Demo store persists to `.data/demo-db.json`; `npm run seed:demo` / `reset:demo`.
- 2026-12-03 — Planted leakage lands at $4,800 (6 unbilled $312, 8 code gaps $196, 3 duplicates $212, 2 duration $362).
- 2026-12-03 — Boot guard refuses production + DEMO_MODE unless ALLOW_DEMO_IN_PROD=true.
- Verification: build exit 0; `tsc --noEmit` clean; 72/72 Vitest; Playwright login→approve→outbox path.
- Unverified: Lighthouse/CWV, live Supabase project, real Twilio/Resend/Anthropic calls (all deliberately stubbed).
