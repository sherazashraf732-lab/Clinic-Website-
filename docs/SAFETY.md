# Safety design — Northfield Agents

This file is the contract for what the agents may and may not do. The code
enforces it; this document explains where.

**This is a demo system. It is not HIPAA certified, not audited, and not connected
to any real patient, insurer or EHR.** The section "Go live" lists what a real
clinic must add.

## 1. No clinical decisions

**No agent diagnoses, interprets a result, suggests medication or treatment, or tells
a patient what a result means.** Agents only track, remind, reconcile and summarise
administrative facts.

Where it is enforced:

- `orders` stores status, dates and the lab's own `lab_flag`. There is **no result
  text column**, so no code can read a result body. See
  `supabase/migrations/0001_schema.sql`.
- `lib/agents/journey/rules.ts` routes a received result by `routing_rules` alone.
  Severity comes from `lab_flag` (normal/abnormal/critical) through a rule a
  clinician wrote. The summary text says "Lab flag: abnormal", never a value.
- The owner narrative prompt (`lib/ai/index.ts`) forbids clinical content, patient
  names and any number not in the input JSON.
- No UI page renders a result body. `/dashboard/patients/[id]` says so in place.

## 2. A person approves anything that leaves the clinic

Every outbound message and every change to a financial or medical record becomes an
`approvals` row with status `pending`. Two exceptions, both narrow:

1. A **patient reminder from a staff-approved template** to a patient with SMS or
   email consent on file (`templates.approved_at` + `consents`).
2. The fixed **emergency reply** (see §7), which is a safety message, not AI.

Where it is enforced:

- `lib/agents/core.ts` creates an approval for every action unless the agent sets
  `auto: true`, and every agent sets `auto` only after checking
  `message_templates.approved_at` and `activeConsent(...)`.
- `lib/agents/approvals.ts` is the only path that calls `agent.execute`, it
  requires `status = 'pending'`, writes an audit row, then re-checks consent,
  quiet hours and the record's current state inside `execute`.
- `/dashboard/approvals` shows the finding (why) and the preview (what will
  happen), with Approve / Edit then approve / Reject.

## 3. Results routing is rule-based only

`routing_rules` is written by a clinician, e.g.
`{"condition":{"lab_flag":"abnormal"},"action":{"route_to":"ordering_clinician","priority":"high"}}`.
With no rule, the default is `warn` to the ordering clinician. The agent never
reads a result to decide severity.

## 4. Audit everything

`lib/audit.ts` `writeAudit()` inserts an append-only `audit_log` row for:

- every agent run start and finish (with stats),
- every finding,
- every approval decision (approve, edit, reject),
- every outbound, blocked or received message,
- consent grants and revocations,
- staff role changes and settings changes.

`/dashboard/audit` is readable to owners and clinicians only.

## 5. Demo data only

- Every seeded patient is `is_demo = true`, uses `@example.com`, and a
  `(512) 555-01xx` number. `lib/messaging/guard.ts` refuses to message a
  non-demo patient at all.
- Every dashboard page carries the banner **"Demo environment. Fake patient data
  only."**
- `assertDemoSafety()` (lib/env.ts, called from instrumentation.ts) refuses to
  boot when `NODE_ENV=production` and `DEMO_MODE=true` unless
  `ALLOW_DEMO_IN_PROD=true`.
- `Reset demo` wipes and reseeds the demo clinic in under 20 seconds (owner only).

## 6. US messaging law (TCPA)

Enforced in `lib/messaging/guard.ts` before anything is stored as sent:

- **No SMS without a consent row of type `sms`** that is not revoked.
- **Every SMS ends with "Reply STOP to opt out."** (`appendStopFooter`).
- **Quiet hours: nothing outbound between 9 PM and 8 AM clinic time.** It is
  queued for 8 AM instead. The check is timezone-aware, using the clinic's
  timezone (`America/Chicago`), not the server's.
- A **STOP reply revokes consent** immediately and is audited; the outbox shows
  the revoked state.
- Bulk approve is restricted to template reminders, never record changes.

## 7. Emergencies

If an inbound message (simulated in the demo) contains emergency phrases — chest
pain, cannot breathe, suicidal ideation, overdose, stroke, severe bleeding, loss of
consciousness, anaphylaxis, seizure — the system:

1. sends the fixed reply **"If this is an emergency, call 911 now. This line is not
   monitored for emergencies."**
2. raises an **Urgent** front-desk task, and
3. audits the detection.

**No AI-written reply is generated on that path.** See
`lib/messaging/inbound.ts` and `lib/messaging/guard.ts`.

## 8. AI is optional and narrow

- Default `AI_PROVIDER=template`. Everything works at zero model cost.
- With `AI_PROVIDER=anthropic`, the model may only (a) smooth an approved
  template's wording, or (b) write the narrative paragraph of the owner summary
  from the metrics JSON.
- `stop_reason` is checked before reading any content.
- Every number in the narrative is validated against the input JSON
  (`numbersAreGrounded`). One ungrounded number, an error or a refusal falls
  back to the template narrative.

## 9. Access control

Roles: owner, clinician, front desk, billing.

| Area                    | Owner | Clinician | Front desk | Billing |
| ----------------------- | ----- | --------- | ---------- | ------- |
| Revenue                 | yes   | yes       | no         | yes     |
| Clinical journey detail | yes   | yes       | yes        | no      |
| Routing rules           | edit  | edit      | no         | no      |
| Agent settings / staff  | edit  | no        | no         | no      |
| Audit log               | yes   | yes       | no         | no      |

Enforced in RLS (`supabase/migrations/0002_rls.sql`) and in the UI
(`lib/auth/roles.ts`, page-level `requireRole`).

## 10. Data handling

- Member IDs are stored only as the last four digits.
- DOB and insurance numbers never go into localStorage (the public mock API keeps
  them in memory only, by design).
- Form bodies are never logged.
- The staff session is a signed httpOnly cookie (`lib/auth/session.ts`).
