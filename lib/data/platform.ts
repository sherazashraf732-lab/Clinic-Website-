/**
 * Sales content for the /platform section. Fictional product story; everything
 * here describes the demo system in this repository.
 */

export type PlatformAgentSlug = "smart-scheduler" | "patient-journey" | "no-show-recovery" | "revenue-leaks" | "owner-summary";

export interface PlatformAgent {
  slug: PlatformAgentSlug;
  name: string;
  group: string;
  status: "Live in demo" | "Coming soon";
  promise: string;
  metric: { value: string; label: string };
  problem: { lead: string; body: string[] };
  whatItDoes: string[];
  steps: Array<{ title: string; body: string }>;
  demo: { title: string; description: string };
  pricing: { availability: string; note: string; includes: string[] };
}

export const platformAgents: PlatformAgent[] = [
  {
    slug: "smart-scheduler",
    name: "Smart Scheduler",
    group: "Schedule & access",
    status: "Live in demo",
    promise: "Every booking confirmed, every slot accounted for.",
    metric: { value: "2", label: "reminders per visit, queued automatically" },
    problem: {
      lead: "The schedule is the clinic's front door, and it leaks.",
      body: [
        "A booking made online on Friday is forgotten by Monday. A patient with no SMS consent silently receives no reminder. Two front-desk staff book the same 9:20 slot from different tabs.",
        "None of this is a people problem. It is a missing system of record between the booking and the visit.",
      ],
    },
    whatItDoes: [
      "Books every visit against the clinic database, in clinic time, with a database-level double-booking constraint.",
      "Queues a confirmation plus a 24-hour and a 2-hour reminder — only to patients with consent, never in quiet hours.",
      "Turns away a taken slot with the next three open times instead of an error.",
      "Shows unfilled capacity tomorrow next to the waitlist so the front desk knows where to call.",
    ],
    steps: [
      { title: "Availability from the real schedule", body: "Open slots are computed from clinician schedules minus booked visits, skipping lunch and respecting a two-hour lead time." },
      { title: "Book inside a constraint", body: "The visit is inserted into Postgres. A tstzrange exclusion constraint makes overlapping visits impossible, even with two tabs open." },
      { title: "Queue the administrative follow-through", body: "Confirmation now, reminders at 24h and 2h, all through the approved template and the consent check." },
    ],
    demo: {
      title: "Pick a slot and watch the checks run",
      description: "Sample availability for one clinician. Choosing a time shows the confirmation and reminder plan that would be queued.",
    },
    pricing: {
      availability: "Included in the demo",
      note: "Scheduling is the foundation; it is priced with the base clinic plan rather than as an add-on.",
      includes: ["Public booking into the database", "Confirmations and reminders", "Waitlist-aware capacity view", "Double-booking constraint"],
    },
  },
  {
    slug: "patient-journey",
    name: "Patient Journey Detective",
    group: "Journey & results",
    status: "Live in demo",
    promise: "No patient falls through the cracks.",
    metric: { value: "4", label: "loop types watched continuously" },
    problem: {
      lead: "Most delayed care is not a clinical failure. It is an unclosed loop.",
      body: [
        "A lab is sent and never returns. A result arrives and sits in a queue for four days. A referral is faxed and never scheduled. A follow-up due in three weeks is remembered by nobody.",
        "Each one is invisible until someone asks. The patient is the one who waits.",
      ],
    },
    whatItDoes: [
      "Builds every patient's path: appointment → visit → lab, imaging, referral → result → review → follow-up.",
      "Raises a finding for a missing report, an unreviewed result, a stuck referral and a missed follow-up.",
      "Routes a received result by the clinician's own rule — abnormal goes to the ordering clinician as High, critical as Urgent plus a front-desk call.",
      "Never reads or displays result text. It only knows the lab's own flag.",
    ],
    steps: [
      { title: "Watch dates and statuses", body: "The agent compares expected-by dates, received timestamps and review timestamps. No result content exists in the system to read." },
      { title: "Apply the clinician's routing rule", body: "Severity and destination come from rules a clinician wrote, for example abnormal → ordering clinician, High." },
      { title: "Draft, then wait", body: "A status request to the facility or a patient reminder becomes an approval. A person decides before anything leaves." },
    ],
    demo: {
      title: "Run the detective on four sample orders",
      description: "A tiny sample journey. See which loops the agent flags, and how the abnormal result is routed without reading it.",
    },
    pricing: {
      availability: "Included in the demo",
      note: "The flagship agent. It is the reason clinics book a demo; it ships with the base plan.",
      includes: ["Journey timeline per patient", "Open-loops board with filters", "Facility status-request approvals", "Routing rules owned by clinicians"],
    },
  },
  {
    slug: "no-show-recovery",
    name: "No-Show Recovery",
    group: "Schedule & access",
    status: "Live in demo",
    promise: "An empty slot becomes someone's appointment.",
    metric: { value: "30", label: "minute waitlist hold, then the next patient" },
    problem: {
      lead: "A no-show costs twice: the visit is lost, and the slot sits empty.",
      body: [
        "A 9:20 no-show is usually discovered at 9:35, after the clinician has already waited. The waitlist is a paper note at the front desk. Nobody calls the next patient because nobody knows the slot is free.",
        "The pattern behind the misses — Monday mornings, one visit type, one clinician's late block — stays invisible.",
      ],
    },
    whatItDoes: [
      "Creates a front-desk call task 15 minutes after the start time with no check-in.",
      "Marks the visit no-show at the end time, with an audit entry, and drafts a warm reschedule with three real openings.",
      "Offers any opened slot to matching waitlist patients in order, holds it for 30 minutes, and books the first YES.",
      "Reports the weekly pattern by weekday, hour, clinician and visit type — and flags patients who missed two visits for a call, never a penalty.",
    ],
    steps: [
      { title: "Detect the miss, gently", body: "A 15-minute task first, because a patient may be parking. Only after the visit ends does the status change." },
      { title: "Offer the slot", body: "Cancellations and no-shows more than two hours out go to the oldest matching waitlist request." },
      { title: "Hold, then release", body: "The held slot expires after 30 minutes and automatically moves to the next patient. The first YES confirms the booking." },
    ],
    demo: {
      title: "Simulate a waitlist offer",
      description: "A slot opens at 2:20 PM. Offer it, watch the 30-minute hold, and see what a YES does.",
    },
    pricing: {
      availability: "Included in the demo",
      note: "If it recovers one visit a week, it pays for itself at most clinics' visit values.",
      includes: ["Late check-in tasks", "Reschedule drafts", "Waitlist holds and YES handling", "Weekly pattern report"],
    },
  },
  {
    slug: "revenue-leaks",
    name: "Revenue Leak Detective",
    group: "Revenue",
    status: "Live in demo",
    promise: "Find the money that quietly never got billed.",
    metric: { value: "$4,800", label: "planted leakage in this month's demo" },
    problem: {
      lead: "Small billing gaps add up to a month of payroll.",
      body: [
        "A completed visit with no invoice. A line missing a CPT or ICD-10 code. A duplicate charge. A nine-minute visit billed at the highest level.",
        "Each one is a few hundred dollars, and each one is easy to miss in a busy week.",
      ],
    },
    whatItDoes: [
      "Finds visits completed more than 24 hours ago with no invoice.",
      "Finds invoice lines missing a CPT or ICD-10 code, duplicate lines, and visit durations that do not support the billed E/M level.",
      "Reconciles completed visits, invoices and payments daily, with the dollar gap.",
      "Buckets unpaid balances at 30, 60 and 90+ days.",
      "Proposes a correction with a before/after preview. Never submits a claim, changes an amount, or contacts an insurer.",
    ],
    steps: [
      { title: "Compare what happened to what was billed", body: "Completed visits, visits with invoices, and paid amounts are joined by visit, not by memory." },
      { title: "Classify the gap", body: "Unbilled visit, missing code, duplicate line, duration mismatch. Duration is flagged for review only." },
      { title: "Ask a biller, do not act", body: "Every correction is an approval. Approving records the decision; a person still applies it in the billing system." },
    ],
    demo: {
      title: "Uncheck the fixes and watch the total",
      description: "Four sample leaks with an estimated at-risk amount. Toggle each one to see how the monthly total is built.",
    },
    pricing: {
      availability: "Included in the demo",
      note: "The pricing conversation is usually a share of recovered revenue; the demo shows the calculation transparently.",
      includes: ["Monthly leakage estimate", "Drill-down to each item", "Aging buckets", "Before/after correction previews"],
    },
  },
  {
    slug: "owner-summary",
    name: "Owner Daily Summary",
    group: "Owner",
    status: "Live in demo",
    promise: "The whole clinic, in five sentences, at 7 AM.",
    metric: { value: "7:00", label: "AM clinic time, every day" },
    problem: {
      lead: "The owner finds out about a bad week on Friday.",
      body: [
        "No-shows, unbilled visits and unreviewed results live in three different screens, none of which the owner opens before clinic starts.",
        "By the time the numbers are assembled by hand, the week has already happened.",
      ],
    },
    whatItDoes: [
      "Computes yesterday's visits, no-shows, new patients, billed and collected revenue, open loops by kind and pending approvals from SQL.",
      "Adds a seven-day trend for each metric and the top three urgent items.",
      "With AI enabled, the model receives only the metrics JSON and writes four to six plain sentences. Any number not in the input rejects the output.",
      "Emails the summary to the owner at 7 AM and keeps a printable page.",
    ],
    steps: [
      { title: "Numbers first", body: "Every figure is a query result. The model never computes, estimates or sums anything." },
      { title: "Narrative last", body: "The optional model rewrites the numbers into plain English. On any error, refusal or ungrounded number, the template narrative ships instead." },
      { title: "Deliver and keep", body: "The summary is stored, emailed through the messaging adapter, and available on a printable page." },
    ],
    demo: {
      title: "Generate yesterday's summary",
      description: "A fixed sample metrics set. Press generate to see the template narrative that is used with zero AI cost — and what the model is allowed to add.",
    },
    pricing: {
      availability: "Included in the demo",
      note: "Works with AI_PROVIDER=template, so there is no model bill for the demo or the base plan.",
      includes: ["Daily metrics and trend", "Printable owner page", "Email through the outbox", "Grounded-narrative validation"],
    },
  },
];

export const agentGroups = [
  { name: "Schedule & access", agents: ["smart-scheduler", "no-show-recovery"], description: "Fill the calendar, protect the visit." },
  { name: "Journey & results", agents: ["patient-journey"], description: "Close every loop between a visit and the next step." },
  { name: "Revenue", agents: ["revenue-leaks"], description: "Find the billing gaps before they age out." },
  { name: "Owner", agents: ["owner-summary"], description: "One honest view of the day, every morning." },
] as const;

export const comingAgents = [
  { name: "Multilingual Reminders", description: "Natural Spanish and English reminders from approved templates, reviewed by staff." },
  { name: "Consent & Family Guardian", description: "Tracks who may receive what, and flags a missing or revoked consent before a send." },
  { name: "Invisible Queue Manager", description: "Balances same-day demand across clinicians without a visible queue." },
  { name: "Staff Workload Balancer", description: "Spots uneven inbox and task load before it becomes a bad week." },
  { name: "Inventory Intelligence", description: "Vaccine and supply levels against the coming schedule." },
  { name: "Patient Friction Detector", description: "Finds where patients drop off between booking, check-in and follow-up." },
];

export const safetyPillars = [
  {
    title: "No clinical decisions, ever",
    body: "No agent diagnoses, interprets a result, suggests medication or tells a patient what a result means. Detection is deterministic code over dates, statuses and the lab's own flag.",
  },
  {
    title: "A person approves what leaves",
    body: "A patient message, a facility fax or email, and any change to a financial or medical record becomes an approval first. The only exception is a reminder from a staff-approved template to a patient with consent on file.",
  },
  {
    title: "Audit everything",
    body: "Every run, finding, approval decision and outbound message writes an audit row with who, what, when and the before/after state.",
  },
  {
    title: "US messaging law built in",
    body: "No SMS without a consent row. Every message ends with “Reply STOP to opt out.” Nothing sends between 9 PM and 8 AM clinic time; it queues for 8 AM.",
  },
  {
    title: "Emergencies bypass the system",
    body: "An inbound message matching emergency phrases receives the fixed 911 reply and raises an Urgent staff task. No model writes that reply.",
  },
  {
    title: "AI is optional and narrow",
    body: "With AI_PROVIDER=template everything works at zero model cost. When enabled, the model only smooths approved wording or writes the owner narrative from numbers it is given.",
  },
];

export const securityPoints = [
  {
    title: "Row-level security",
    body: "Every table carries clinic_id. Policies restrict staff to their own clinic, with role checks on top: front desk cannot read revenue, billing cannot read journey detail, only clinicians edit routing rules.",
  },
  {
    title: "Least-privilege data",
    body: "Result text is never stored. Member IDs are reduced to the last four digits. Passwords live in Supabase Auth, never in a table. The audit log is append-only in practice and restricted to owners and clinicians.",
  },
  {
    title: "BAA-ready vendors",
    body: "The stack is designed for Supabase, the hosting provider, the model provider, Twilio and the email provider on their HIPAA-eligible plans with signed BAAs before any real patient data is loaded.",
  },
  {
    title: "Retention and deletion",
    body: "Demo data can be wiped in seconds. A production clinic chooses an explicit retention window per table, with documented deletion on request and a breach-response runbook.",
  },
];

export const platformFaqs = [
  {
    question: "Does the AI make clinical decisions?",
    answer: "No. The agents detect administrative gaps with deterministic code. The optional model only rewrites approved template wording or writes the owner narrative from numbers it is given.",
  },
  {
    question: "What does a demo include?",
    answer: "A seeded demo clinic with fake patients, 90 days of history, planted problems in each agent, four role-based logins, an approvals inbox, a simulated phone and inbox, and a time-travel control for showing a week in minutes.",
  },
  {
    question: "How long does setup take?",
    answer: "The demo is local or a demo deployment. A real clinic needs its scheduling data, staff roles, message templates and routing rules — typically a short onboarding project, not a migration of clinical records.",
  },
  {
    question: "Can we keep our EHR?",
    answer: "Yes. This system sits beside the EHR and works with scheduling, status and billing exports. Real EHR integration goes through FHIR and is on the go-live checklist, not in this demo.",
  },
];
