# Seven-minute demo script

A click path for a live or recorded demo of Northfield Agents on fake data.
Every step is a real interaction with the database; nothing is a slide.

## Before you start (2 minutes, not counted)

```bash
cp .env.example .env.local     # defaults are fine for the demo
npm install
npm run seed:demo              # writes .data/demo-db.json
npm run dev                    # http://localhost:3000
```

Open `/login`. The four demo accounts are one click each. If this is a demo
deployment (`NODE_ENV=production`), set `ALLOW_DEMO_IN_PROD=true`.

Reset between runs with **Reset demo** in the top bar (owner only), or
`npm run reset:demo`.

## Minute 0–1 · Front desk, a normal morning

1. Sign in as **Front desk**.
2. Land on **Today**: the day's visits, checked-in counter, newest findings and
   the approvals count. Read the banner: _Demo environment. Fake patient data
   only._
3. Point at the **simulated clock** in the top bar. It is a real clinic clock;
   the agents use it.

## Minute 1–2 · The journey detective raises a real gap

4. Open **Journeys**. Filter by _Not reviewed_, then _Missing report_.
5. Open a patient with an abnormal flag. Note that the page shows the lab's flag
   and the dates — **never a result value**.
6. Say: "This is the flagship. The agent watched appointment → visit → order →
   result → review → follow-up, and raised the loop. It did not read the result."

## Minute 2–3 · One person decides

7. Open **Approvals**. The first card shows _why_ (the finding) and _exactly what
   will happen_ (the message preview).
8. Press **E** or click **Edit** on the message, change one word, **Save &
   approve**. The card moves to _Recently decided_.
9. Press `J`/`K` to move between cards and mention the keyboard path.

## Minute 3–4 · A no-show and the waitlist

10. Open **Appointments**, press **+1d** in the clock, then **Run agents**.
11. Back on **No-shows**: show the weekly pattern (Monday mornings), the
    waitlist, and the hold. Simulate a reply of `YES` in the outbox.
12. In **Outbox**, show the offered slot text, the 30-minute hold, and the booked
    confirmation. Every SMS ends with the STOP footer.

## Minute 4–5 · Where the money quietly goes

13. Sign in as **Billing** (or open Revenue as owner).
14. **Revenue** shows _Estimated leakage this month_ of about **$4,800** and the
    four kinds of item. Uncheck two items and watch the total drop.
15. Open an item's preview: before → after, review only. Say clearly: "The system
    never changes an amount and never submits a claim."

## Minute 5–6 · The owner's morning

16. Sign in as **Owner**. Open **Owner summary**. Yesterday's numbers, the 7-day
    trend and the top urgent items.
17. Press **Generate now**. With `AI_PROVIDER=template` this costs nothing; with
    Anthropic enabled, the model only smooths the paragraph and every number is
    checked against the JSON.

## Minute 6–7 · Prove it is safe

18. Open **Audit log**. Filter by _Agents_. Every run, finding, decision and
    message is there with before/after.
19. Open **Agents** and show the settings, the schedule and the "Run now" button.
20. Close with: "Nothing leaves the clinic without a person. No agent makes a
    clinical decision. Demo only, fake patients." Point at `/platform` for the
    public explanation.

## If a step fails

- **No findings appear**: press **Run all agents** (top bar or Agents page). A
  fresh database bootstraps one run automatically.
- **Time has moved on**: press **+1d** or **Reset demo**.
- **Approvals inbox empty**: run all agents; pending items come from the seeded
  planted problems.
- **Outbox empty**: approve a reminder first (template reminders auto-send only with
  consent), or press **+1w**.
