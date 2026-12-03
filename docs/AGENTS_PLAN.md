# Clinic AI Agents — build plan

Working name: **Northfield Agents**. It sits on top of the finished public site and
reuses the "Quiet Pulse" design system (bone paper, pine ink, one amber signal,
ECG trace language, square corners, mono readouts).

## Ground rules

- The public site must keep working with no database. `DATA_SOURCE=mock` (default)
  reads a deterministic, file-backed demo database in `.data/demo-db.json`.
- `DATA_SOURCE=supabase` is the production path: `supabase/migrations/*.sql` define
  the schema, RLS and indexes; `lib/db/supabase.ts` is the adapter.
- No agent ever reads or writes clinical result text. `orders` stores only status,
  dates and the lab's own `lab_flag`.
- Nothing leaves the clinic without an `approvals` row, except reminders built from
  staff-approved templates for patients with SMS/email consent.
- `now` is always injectable. The dashboard's time-travel control moves a simulated
  clock for the demo clinic only.

## Files to add

### Database
- `lib/db/types.ts` — row types for every table.
- `lib/db/seed.ts` — deterministic seed (fixed PRNG seed, planted problems).
- `lib/db/mock-store.ts` — in-process store persisted to `.data/demo-db.json`.
- `lib/db/repo.ts` — typed accessors and mutations used by agents and pages.
- `lib/db/index.ts` — `DATA_SOURCE` switch, clinic id resolution, clock.
- `lib/db/supabase.ts` — server client (service role for jobs, anon+RLS for reads).
- `supabase/migrations/0001_schema.sql`, `0002_rls.sql`, `0003_seed_helpers.sql`.

### Agents
- `lib/agents/types.ts`, `lib/agents/core.ts` (run wrapper, dedupe, audit).
- `lib/agents/{scheduler,journey,noshow,revenue,summary}/{index,rules,rules.test}.ts`
- `lib/agents/clock.ts` — timezone, business-day and quiet-hour maths (pure).
- `lib/agents/index.ts` — registry.

### Adapters
- `lib/ai/index.ts` — `template` (default) and `anthropic`.
- `lib/messaging/index.ts` — `outbox` (default), `twilio`, `resend`.
- `lib/messaging/guard.ts` — consent, TCPA quiet hours, STOP footer, emergency phrases.
- `lib/audit.ts` — `writeAudit()`.
- `app/api/inngest/route.ts` — crons and events.

### Auth and dashboard
- `lib/auth/*` — demo accounts, signed session cookie, role helpers.
- `middleware.ts` — protects `/dashboard`.
- `app/login/page.tsx`.
- `app/(dashboard)/layout.tsx` and `app/(dashboard)/dashboard/*` (16 pages).
- `app/api/dashboard/*` action routes, `app/api/auth/*`.

### Public product pages
- `lib/data/platform.ts`, `app/(site)/platform/**`.

### Demo and docs
- `scripts/seed-demo.ts` (`npm run seed:demo`), `scripts/reset-demo.ts`.
- `docs/SAFETY.md`, `docs/DEMO_SCRIPT.md`, `docs/GO_LIVE.md`, `docs/AGENTS_PLAN.md`.
- `vitest.config.ts`, `lib/**/rules.test.ts`, `e2e/approval.spec.ts`.

## Risks

1. **Route groups.** The marketing chrome lives in the root layout today, so the
   marketing pages move under `app/(site)/` and the root layout keeps only fonts and
   the document shell. All links and metadata stay identical.
2. **Serverless persistence.** The JSON demo store is for local demo only; on
   serverless it must be Supabase. Called out in `TODO(prod)` and README.
3. **Timezone maths.** Agents run in `America/Chicago`; all date logic goes through
   `lib/agents/clock.ts` so tests can pin boundaries (DST, 9 PM quiet hours).
4. **Realtime.** Supabase Realtime needs a project; demo mode polls every 6 seconds
   through the same hook, so the UI behaviour is identical during a demo.
5. **Fake data hygiene.** Every seeded patient is `@example.com`, 555 numbers, and
   `is_demo=true`; dashboard pages render the demo banner.
