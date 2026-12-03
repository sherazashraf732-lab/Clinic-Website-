# Go-live checklist

The demo deliberately stops short of production. **None of the items below are
done in this repository.** A real clinic must not load patient data until every
box is ticked.

## Contracts and compliance

- [ ] Signed BAA with **Supabase** on a HIPAA-eligible plan.
- [ ] Signed BAA with the **hosting provider** on a business plan (the free/hobby
      tier is not for commercial use).
- [ ] Signed BAA with the **model provider** (only if `AI_PROVIDER=anthropic`).
- [ ] Signed BAA with **Twilio** and a completed **A2P 10DLC** registration, with
      verified sender numbers and opt-out handling live.
- [ ] Signed BAA with the **email provider**; sending domain authenticated.
- [ ] Named **privacy officer** and security officer.
- [ ] Breach-response runbook with a 60-day notification clock and contact tree.
- [ ] **Penetration test** and an independent review of the RLS policies.
- [ ] Legal review of the TCPA consent flow, STOP handling and quiet hours.

## Infrastructure

- [ ] Enable Point-in-Time Recovery / daily backups, and **test a restore**.
- [ ] Retention and deletion policy per table, implemented and documented.
- [ ] Rotate `AUTH_SECRET`, set Secure cookies, add session revocation.
- [ ] Replace the demo signed-cookie auth with **Supabase Auth** + RLS.
- [ ] Move scheduled jobs to **Inngest** with `INNGEST_EVENT_KEY` and
      `INNGEST_SIGNING_KEY`; alert on failed runs.
- [ ] Set `DEMO_MODE=false`; keep `ALLOW_DEMO_IN_PROD` unset.
- [ ] Remove the demo banner, demo accounts and `Reset demo` from production.
- [ ] Add error monitoring (Sentry or similar) with PHI scrubbing.
- [ ] Rate limiting on public forms and inbound webhooks.

## Integrations

- [ ] **EHR through FHIR** — athenahealth, eClinicalWorks or Epic — for
      appointments, orders, results status and billing exports.
- [ ] Clearinghouse for eligibility checks (e.g. Availity).
- [ ] Real scheduling source of truth (or keep Supabase as the system of record,
      explicitly agreed with the clinic).
- [ ] Lab and imaging interfaces: result **status and flag only**, never result
      text.
- [ ] Fax provider for referral status requests, if fax is used.
- [ ] Payments processor for patient balances (out of scope here).

## Data migration

- [ ] Map and de-duplicate patients and providers.
- [ ] Import schedules exactly, including lunch and blocked time.
- [ ] Import message templates and get clinical approval for each.
- [ ] Have clinicians write the initial routing rules themselves.
- [ ] Run a shadow week: agents find, staff do not act on anything without
      checking the source system.
- [ ] Train staff on the approvals inbox, STOP handling and the emergency path.

## Verification before launch

- [ ] Full RLS test suite: each role can only read what the matrix allows.
- [ ] Consent, quiet-hours and STOP tests against the real provider sandbox.
- [ ] Load test the dashboard with a realistic clinic volume.
- [ ] Backup restore drill completed.
- [ ] Incident tabletop exercise completed.
- [ ] Signed go-live approval from the clinic owner and privacy officer.

## Known limitations in this demo

- The JSON demo store is local-only; serverless deployments must use Supabase.
- Realtime polling in demo mode is 6 seconds; Supabase Realtime replaces it.
- Billing corrections are recorded, not applied to a billing system.
- No EHR, clearinghouse, payment or real messaging credentials exist.
