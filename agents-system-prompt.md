# MASTER PROMPT 2 (Freebuff / DeepSeek): Clinic AI Agents System on top of the existing Northfield site

You are a senior full-stack engineer working as a coding agent inside the **existing** Northfield Family Medicine Next.js project in this folder. The public website is finished. Your job is to add a working **AI agents system for clinic staff**: a real database, staff login, a dashboard, an approvals inbox, and 5 agents. It must run end to end on **free tiers with made-up demo data**, so the owner can demo it to US clinics and later switch it to a paying client's real setup.

Do not ask questions. Where something is unspecified, make the sensible choice for a US primary-care practice and leave a `// TODO(prod):` comment.

---

## 0. What already exists (read it before you change anything)

Run `ls`, read `README.md`, `PROGRESS.md` (if present), `package.json`, `tailwind.config.ts`, `app/globals.css`, `lib/api/*`, `lib/schemas.ts`, `lib/store/booking.ts`, `lib/data/*` and `app/api/*/route.ts`. Known facts from the website build:

- Next.js 14.2 App Router, TypeScript strict, Tailwind, GSAP + ScrollTrigger, Lenis, react-hook-form + zod, Zustand. `npm run build`, `tsc --noEmit` and Prettier were all clean.
- **Design system "Quiet Pulse":** one ECG trace is the identity (`Logo.tsx`, `TraceDivider.tsx`, `PulseCanvas`). Bone paper `#F4F3EC`, deep pine ink `#1D3A33`, sage instrument grid, one accent amber `#C0711C` (`#94550F` for small text). Fonts: Bricolage Grotesque, Instrument Sans, JetBrains Mono for readouts. Square corners, hairline rules, asymmetric grids, no emoji, no purple, no glass. Component classes in `globals.css`: `.shell`, `.grid-paper`, `.btn-wipe`, `.link-draw`, `.field-input`, `.readout`.
- The 10 motion components (`MagneticButton`, `SpotlightGrid`, `TiltCard`, `Reveal`, `StickyHeader`, `CustomCursor`, `SmoothScroll`, `BackToTop`, etc.) are in `components/ui` and `components/motion`.
- Every form goes through `lib/api` (interface in `client.ts`, `mockApi` implementation). The 8 handlers in `app/api/*` validate with the shared zod schemas. These carry `TODO(backend)` markers.

**Rules for existing code:** never break a public route. Reuse the tokens, classes and components above for every new screen, so the dashboard looks like the same product. Keep `mockApi` working behind a flag so the site still runs with no database (`DATA_SOURCE=mock|supabase`).

---

## 1. Non-negotiable safety rules (put these in `docs/SAFETY.md` and enforce them in code)

1. **No clinical decisions.** No agent diagnoses, interprets a result, suggests medication or treatment, or tells a patient what a result means. Agents only track, remind, reconcile and summarise administrative facts.
2. **Human approval.** Anything that leaves the clinic (a patient message, a fax or email to another facility) or changes a financial or medical record becomes an `approval` row first. Exception: a patient reminder sent from a template that staff pre-approved, and only to a patient with SMS consent on file.
3. **Results routing is rule-based only.** A result is routed by `routing_rules` that a clinician created (for example "any result the lab marks abnormal goes to the ordering clinician's inbox as High"). The agent reads the lab's own flag field and never reads or summarises the result text.
4. **Audit everything.** Every agent run, finding, approval decision and outbound message writes an `audit_log` row (who, what, when, before and after).
5. **Demo data only.** Seed data is obviously fake (555 numbers, `@example.com` emails, names from a fixed fake list). A banner on every dashboard page says "Demo environment. Fake patient data only." Add a check that refuses to start in `NODE_ENV=production` with `DEMO_MODE=true` unless `ALLOW_DEMO_IN_PROD=true`.
6. **US messaging law (TCPA).** No SMS without a `consents` row of type `sms`. Every SMS ends with "Reply STOP to opt out." No messages between 9 PM and 8 AM in the clinic's time zone; queue them for 8 AM. A STOP reply (simulated in the demo) revokes consent.
7. **Emergencies.** If an inbound patient message (simulated) contains emergency phrases (chest pain, can't breathe, suicide, overdose, and so on), the system sends a fixed reply ("If this is an emergency, call 911 now.") and raises an Urgent staff alert. No AI-written reply.
8. **AI is optional and narrow.** The language model only rewrites approved templates into friendlier wording or writes the narrative paragraph of the Owner Summary from numbers it is given. All numbers, decisions and detections come from SQL and code, never from the model. With `AI_PROVIDER=template` (the default) everything works with zero AI cost.

---

## 2. Stack (all free tiers for the demo)

| Need | Use | Free-tier notes |
|---|---|---|
| Database, auth, row security | **Supabase** (Postgres + Auth + RLS) via `@supabase/supabase-js` and `@supabase/ssr` | A free project pauses after a week without activity, so add a `README` note on how to resume it. Local dev with `supabase start` (Docker) is optional |
| Migrations | SQL files in `supabase/migrations/` | Plain SQL. No ORM magic, so it is easy to review |
| Scheduled and event jobs | **Inngest** (`inngest` package, route `app/api/inngest/route.ts`) | Free tier is enough for a demo. Also add a "Run now" button for every agent, so the demo never waits on a schedule |
| AI (optional) | `@anthropic-ai/sdk`, model from env `AI_MODEL` (default `claude-opus-5-5`; set `claude-haiku-5-5` for a much cheaper demo) | `AI_PROVIDER=template` by default. Always check `stop_reason` before reading content, and fall back to the plain template on any error or refusal |
| Messages | `MESSAGING_PROVIDER=outbox` (default): every SMS and email is stored and shown in a **simulated phone and inbox** in the dashboard. Optional `twilio` (trial: only sends to verified numbers) and `resend` adapters | Outbox mode is what the demo uses |
| Tests | Vitest for agent rules, Playwright for one end-to-end approval flow | |

Put adapters behind interfaces: `lib/ai/index.ts` (`template` | `anthropic`), `lib/messaging/index.ts` (`outbox` | `twilio` | `resend`), `lib/db/index.ts`. Add every env var to `.env.example` with a comment.

---

## 3. Database (write this as migrations, with RLS on every table)

Every table has `id uuid pk default gen_random_uuid()`, `clinic_id uuid not null references clinics`, `created_at`, `updated_at`. RLS policy pattern: a user can read and write rows only where `clinic_id` matches their `profiles.clinic_id`, with extra role checks below.

- `clinics` (name, timezone, address, phone, hours jsonb, settings jsonb)
- `profiles` (user_id → auth.users, clinic_id, full_name, role: `owner` | `clinician` | `front_desk` | `billing`)
- `clinicians` (profile_id nullable, name, credentials, specialty, color, accepts_new bool). Seed from `lib/data/doctors.ts`
- `schedules` (clinician_id, weekday, start_time, end_time, slot_minutes)
- `patients` (first_name, last_name, dob, phone, email, preferred_language `en`|`es`, insurance_carrier, member_id_last4 only, is_demo bool default true)
- `appointments` (patient_id, clinician_id, starts_at, ends_at, type, reason, status: `scheduled` | `confirmed` | `checked_in` | `completed` | `no_show` | `cancelled`, source `web`|`phone`|`agent`, reference). Add an exclusion constraint with `tstzrange` so one clinician can never be double-booked
- `waitlist_entries` (patient_id, clinician_id nullable, earliest, latest, notes, status)
- `visits` (appointment_id, completed_at, duration_minutes, visit_type)
- `orders` (patient_id, visit_id, ordering_clinician_id, kind: `lab` | `imaging` | `referral`, description, receiving_facility, receiving_contact, ordered_at, expected_by, status: `ordered` | `sent` | `scheduled` | `result_received` | `reviewed` | `closed` | `cancelled`, result_received_at, reviewed_at, lab_flag: `normal` | `abnormal` | `critical` | null). **The system never stores or reads result text**, only these fields
- `follow_ups` (patient_id, visit_id, due_on, reason, status `open` | `scheduled` | `done` | `dismissed`, linked_appointment_id)
- `invoices` (visit_id, patient_id, status `draft` | `open` | `paid` | `void`, total_cents, balance_cents, issued_at, due_at) and `invoice_lines` (invoice_id, cpt_code, icd10_codes text[], units, amount_cents)
- `payments` (invoice_id, amount_cents, paid_at, method)
- `consents` (patient_id, type `sms` | `email` | `family_share` | `treatment_form`, granted_at, revoked_at, source, document_ref)
- `message_templates` (key, channel, language, body with `{{placeholders}}`, approved_by, approved_at)
- `messages` (patient_id nullable, to, channel `sms`|`email`|`fax`, direction `out`|`in`, body, status `queued` | `sent` | `delivered` | `failed` | `blocked`, block_reason, template_key, agent_run_id, approval_id, scheduled_for)
- `routing_rules` (created_by clinician, condition jsonb e.g. `{"lab_flag":"abnormal"}`, action jsonb e.g. `{"route_to":"ordering_clinician","priority":"high"}`, active)
- `tasks` (assigned_role, assigned_profile_id, title, detail, priority `low`|`normal`|`high`|`urgent`, due_at, status, source_finding_id)
- `agents` (key, name, enabled, schedule_cron, settings jsonb)
- `agent_runs` (agent_key, started_at, finished_at, status, stats jsonb, error)
- `agent_findings` (agent_key, run_id, entity_type, entity_id, patient_id, kind, severity `info`|`warn`|`high`|`urgent`, summary, details jsonb, status `open` | `actioned` | `resolved` | `dismissed`, dedupe_key unique per clinic)
- `approvals` (finding_id, agent_key, action_type e.g. `send_message` | `send_status_request` | `correct_invoice_line` | `offer_slot`, payload jsonb, preview text, status `pending` | `approved` | `edited` | `rejected` | `expired`, decided_by, decided_at, decision_note)
- `daily_summaries` (for_date, metrics jsonb, narrative, delivered_at)
- `audit_log` (actor_type `user`|`agent`|`system`, actor_id, action, entity_type, entity_id, before jsonb, after jsonb, at)

Add indexes on every foreign key and on (`clinic_id`, `status`) columns that agents filter on.

---

## 4. Agent framework (`lib/agents/`)

```ts
interface Agent {
  key: string; name: string; defaultSchedule: string;          // cron
  detect(ctx: AgentContext): Promise<FindingInput[]>;          // read-only SQL, deterministic
  propose(ctx: AgentContext, f: Finding): Promise<ActionInput[]>; // creates approvals or auto-actions per policy
  execute(ctx: AgentContext, approval: Approval): Promise<void>;  // only runs on approved items
}
```

- `runAgent(key, clinicId, { now })` wraps a run: it creates `agent_runs`, calls `detect`, upserts findings by `dedupe_key` (so the same problem is never raised twice), calls `propose` for new findings, writes audit rows and records stats.
- **`now` is injectable everywhere.** The demo has a "time travel" control (+1 hour, +1 day, +1 week) that changes the simulated clock for the demo clinic and then runs the agents. That is how a 2-minute demo shows a week of work.
- `execute` re-checks consent, quiet hours and the record's current state before acting. It is idempotent.
- Inngest functions: one cron per agent (from `agents.schedule_cron`), plus events `appointment/updated`, `order/updated`, `approval/decided`, `message/inbound`.

---

## 5. The 5 agents (build all of them, in this order)

For each agent create `lib/agents/<key>/index.ts`, `rules.ts` (pure functions), `rules.test.ts` (Vitest, at least 6 cases each, including edge cases and time-zone boundaries), and a dashboard page.

### 5.1 Smart Scheduler (core, `scheduler`)
- Move the existing `/book` flow and home booking widget to the real database when `DATA_SOURCE=supabase`: availability = `schedules` minus booked `appointments`, in the clinic's time zone. Keep the same UI and Zustand store.
- On booking: create the appointment, and queue a confirmation from a template (only if consent), plus a reminder 24 hours before and 2 hours before.
- Prevent double booking with the database constraint and show a friendly "That time was just taken" message with the next 3 slots.

### 5.2 Patient Journey Detective (`journey`), the flagship
Tracks every patient's path: appointment → visit → orders (lab, imaging, referral) → result back → reviewed → follow-up done. Findings (each has a severity and a dedupe key):
- **Missing report:** order `sent` or `scheduled` and `now > expected_by` (default lab 3 days, imaging 7, referral consult note 21; set per clinic in `agents.settings`). Severity rises the longer it is overdue.
- **Result not reviewed:** `result_received` and not `reviewed` after 2 business days. Route by `routing_rules` (for example, if `lab_flag` is `abnormal` or `critical`, a High or Urgent task goes to the ordering clinician). Never show or interpret result content.
- **Referral stuck:** referral `sent` with no `scheduled` status after 7 days. Proposes a status-request fax or email to the receiving facility (approval).
- **Follow-up missed:** `follow_ups.due_on` passed and no linked appointment. Proposes a patient reminder (approval, or auto from an approved template with consent) plus a front-desk call task.
- **Journey timeline UI:** `/dashboard/patients/[id]` shows the patient's journey as a horizontal ECG-style trace (reuse the trace visual). Each step is a beat, gaps are flat lines, and overdue gaps are amber. `/dashboard/journeys` lists open loops, filterable by kind, clinician and age.

### 5.3 No-Show Recovery (`noshow`)
- 15 minutes after `starts_at` with no `checked_in`: a front-desk task "Call or mark no-show". At `ends_at`: the status becomes `no_show` (audit logged).
- Proposes a reschedule message with 3 open slots (auto if a template is approved and consent exists).
- When any slot opens (cancel or no-show and it is still more than 2 hours away): offer it to matching `waitlist_entries` in order, hold for 30 minutes, then the next person. The first "YES" reply (simulated in the outbox) books it.
- Weekly pattern report: no-show rate by weekday, hour, clinician and visit type, with the patients who missed 2 or more in 90 days (flag for a staff call, never a penalty).

### 5.4 Revenue Leak Detective (`revenue`)
- Completed visit with no invoice after 24 hours. An invoice line with no CPT code or no ICD-10 code. A visit duration that doesn't fit its billed E/M level, flagged as "review" only (never changes a code). Duplicate lines. Unpaid balances in 30, 60 and 90+ day buckets.
- Daily reconciliation: completed visits vs invoices vs payments, with the dollar gap.
- Proposes corrections as approvals with a before/after preview. **Never submits claims, never changes an amount on its own, never contacts insurers.**
- `/dashboard/revenue` shows "Estimated leakage this month: $X" from planted demo data, with drill-down to each item.

### 5.5 Owner Daily Summary (`summary`)
- 7:00 AM clinic time. Metrics from SQL only: yesterday's visits, no-shows, new patients, revenue billed and collected, open journey loops by kind, pending approvals, top 3 urgent items, plus a 7-day trend for each.
- With `AI_PROVIDER=anthropic`, the model gets **only the metrics JSON** and writes a 4 to 6 sentence plain-English narrative. The system prompt forbids clinical content, patient names and any number not in the JSON; validate that every number in the output appears in the input, else fall back to the template narrative.
- Shown at `/dashboard/summary` (with a printable page) and emailed to the owner through the messaging adapter (outbox in the demo).

---

## 6. Dashboard (`app/(dashboard)/dashboard/...`, behind Supabase Auth)

- **Login** `/login` with the 4 demo accounts shown as one-click buttons when `DEMO_MODE=true` (owner, clinician, front desk, billing). Passwords come from env.
- **Layout:** left rail navigation, top bar with clinic name, simulated clock + time-travel control (demo only), demo banner, and a search box (patients by name). Use the Quiet Pulse tokens and classes, square corners, hairlines and the mono `.readout` style for numbers.
- **Pages:**
  - `/dashboard` Today: the day's appointments timeline, live counters (checked in, waiting, no-shows), the 5 newest findings, pending approvals count, and an agents activity feed.
  - `/dashboard/approvals`: inbox grouped by agent. Each item shows why (the finding), exactly what will happen (preview of the message or change) and buttons Approve / Edit then approve / Reject with note. Keyboard shortcuts (A, E, R, J/K). Bulk approve for template reminders only.
  - `/dashboard/journeys`, `/dashboard/patients`, `/dashboard/patients/[id]`
  - `/dashboard/appointments` (day and week view, drag to reschedule with the same constraint checks)
  - `/dashboard/no-shows`, `/dashboard/revenue`, `/dashboard/summary`
  - `/dashboard/outbox`: the simulated phone (SMS thread per patient, with a "simulate reply" box for YES, STOP and free text) and the email inbox
  - `/dashboard/agents`: each agent's card with on/off, schedule, settings form (zod-validated), "Run now", last runs with stats, and its findings
  - `/dashboard/templates` (create and approve templates, English and Spanish)
  - `/dashboard/rules` (clinicians create routing rules)
  - `/dashboard/audit` (filterable audit log)
  - `/dashboard/settings` (clinic info, hours, staff and roles)
- **Role access:** front desk sees no revenue pages, billing sees no clinical journey details beyond what billing needs, only clinicians edit routing rules, only owners change agent settings and staff. Enforce in RLS **and** in the UI.
- Realtime: subscribe to `approvals`, `agent_findings` and `messages` with Supabase Realtime so counters update live during a demo.

---

## 7. Product pages on the public site (for selling the system)

Add a `/platform` section (linked from the footer as "For clinics: our AI agents"):
- `/platform`: hero that states the promise ("No patient falls through the cracks"), the 4 agent groups, a "Doctor stays in control" block that explains the safety rules in plain words, a short animated walkthrough of the approvals inbox (GSAP, using the existing motion components), and "Book a demo".
- `/platform/agents` hub, and `/platform/agents/[slug]` for each of the 5 agents. Each page uses exactly this order: **Problem → What it does → How it works (3 steps) → Demo (an interactive mock that runs on sample data in the browser) → Pricing / Availability**. Status chips: Live in demo, Coming soon. Also list the "next" agents as Coming soon: Multilingual Reminders, Consent & Family Guardian, Invisible Queue Manager, Staff Workload Balancer, Inventory Intelligence, Patient Friction Detector.
- `/platform/security`: HIPAA approach, BAA-ready vendors, audit log, RLS, data retention. Write it as "designed for", not "certified".
- `/platform/book-demo` form through the same `lib/api` pattern.

---

## 8. Demo seed and reset (`scripts/seed-demo.ts`, `npm run seed:demo`)

Deterministic (a fixed random seed). Data for one demo clinic:
- The 5 clinicians from `lib/data/doctors.ts`, with schedules matching the site's hours.
- 300 fake patients (names from a fixed list, 555-01xx phones, `@example.com` emails, 25% Spanish preferred, 85% with SMS consent).
- 90 days of past appointments plus 14 days ahead. About 11% no-shows, more on Monday mornings.
- Orders with planted problems: 9 overdue labs, 3 overdue imaging, 4 stuck referrals, 5 results not reviewed (2 flagged abnormal), 12 missed follow-ups.
- Invoices with planted leaks totalling about $4,800 this month: 6 visits with no invoice, 8 lines missing codes, 3 duplicates, 2 duration mismatches, plus an aging tail.
- 6 waitlist entries, and pre-approved templates in English and Spanish.
- Routing rule: "abnormal → ordering clinician, High; critical → ordering clinician, Urgent + front desk call task".

A **"Reset demo"** button (owner only, demo mode only) wipes and reseeds the demo clinic in under 20 seconds. Add `docs/DEMO_SCRIPT.md`: a 7-minute click path that shows each agent finding a problem, the approval, the outbox message, the patient's "YES", the slot filled, the revenue gap, and the morning summary.

---

## 9. Work in phases (write progress to `PROGRESS.md` after each)

1. **Read and plan.** Read the existing code (section 0). Write `docs/AGENTS_PLAN.md`: the files you will add or change, the migration list, and risks. Do not change code yet.
2. **Database.** Supabase client setup, migrations, RLS, seed script, `DATA_SOURCE` flag, `lib/db`. Run the migrations against a local or free project and seed it.
3. **Auth and dashboard shell.** Login, roles, layout, demo banner, clock and time-travel, Today page.
4. **Agent framework and adapters.** `lib/agents` core, `lib/ai`, `lib/messaging` (outbox), Inngest wiring, audit logging, approvals inbox and outbox pages.
5. **Agents.** Scheduler → Journey Detective → No-Show Recovery → Revenue Leak → Owner Summary, each with its rules tests passing before the next.
6. **Product pages** (`/platform/...`).
7. **Hardening.** Role checks, quiet hours, consent, emergency phrases, idempotency, error states, empty states, loading skeletons, accessibility (keyboard-only approvals), mobile layout for the dashboard (approvals usable on a phone).
8. **Verify.** `npm run build`, `tsc --noEmit`, `npx vitest run`, one Playwright test (log in as front desk → open approvals → approve a reminder → see it in the outbox). Fix everything. Then follow `DEMO_SCRIPT.md` yourself and fix anything that breaks.

If the session stops, read `PROGRESS.md` and continue from the next unfinished phase. Never leave a file half-written and never write "rest of the code here".

---

## 10. Do not do (yet)

No real patient data, no real insurer or EHR connections, no claim submission, no payments, no production Twilio numbers. Write all of these as a checklist in `docs/GO_LIVE.md`: signed BAAs with Supabase, hosting, Anthropic, Twilio and the email provider (each on its HIPAA-eligible plan); Twilio A2P 10DLC registration; a paid Vercel plan (the Hobby plan is for non-commercial use); backups and retention policy; a breach-response runbook; a privacy officer; a penetration test; EHR integration through FHIR (athenahealth, eClinicalWorks, Epic); a clearinghouse for eligibility checks (for example Availity).

---

## 11. Final output

A short summary in chat: what was built (with file paths), the results of build, typecheck and tests, how to run the demo locally (`.env` setup, `npm run seed:demo`, demo logins), the free-tier limits to know about, and the full list of `TODO(prod)` items.
