"use client";

import { useState } from "react";
import { Check, Clock3, Play, RotateCcw } from "lucide-react";
import type { PlatformAgentSlug } from "@/lib/data/platform";
import { cn } from "@/lib/utils";

type Order = {
  id: string;
  label: string;
  status: string;
  flag: "normal" | "abnormal" | "critical" | null;
  days: number;
  expected: number;
};

const JOURNEY_ORDERS: Order[] = [
  { id: "1", label: "A1c · on-site lab", status: "sent, no result", flag: null, days: 6, expected: 3 },
  { id: "2", label: "Chest X-ray · imaging center", status: "result received", flag: "abnormal", days: 4, expected: 2 },
  { id: "3", label: "Cardiology referral", status: "sent, not scheduled", flag: null, days: 12, expected: 7 },
  { id: "4", label: "Lipid panel · on-site lab", status: "reviewed", flag: "normal", days: 2, expected: 2 },
];

const LEAKS = [
  { id: "a", label: "6 completed visits with no invoice", cents: 187200 },
  { id: "b", label: "8 invoice lines missing a code", cents: 156800 },
  { id: "c", label: "3 duplicate lines", cents: 63600 },
  { id: "d", label: "2 duration / E/M mismatches (review only)", cents: 72400 },
];

const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(
    cents / 100,
  );

export function AgentDemo({ slug }: { slug: PlatformAgentSlug }) {
  if (slug === "smart-scheduler") return <SchedulerDemo />;
  if (slug === "patient-journey") return <JourneyDemo />;
  if (slug === "no-show-recovery") return <NoShowDemo />;
  if (slug === "revenue-leaks") return <RevenueDemo />;
  return <SummaryDemo />;
}

function Frame({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer: string;
}) {
  return (
    <div className="border border-ink/15 bg-paper">
      <div className="flex items-center justify-between border-b border-ink/10 px-3 py-1.5">
        <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-mute">
          Interactive demo · sample data
        </span>
        <span className="inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.1em] text-open">
          <span className="h-1 w-1 rounded-full bg-open" /> no database calls
        </span>
      </div>
      <div className="p-4">{children}</div>
      <p className="border-t border-ink/10 px-3 py-2 text-[11px] leading-relaxed text-ink-mute">{footer}</p>
    </div>
  );
}

function SchedulerDemo() {
  const slots = [
    { time: "9:00 AM", taken: true },
    { time: "9:20 AM", taken: false },
    { time: "10:40 AM", taken: false },
    { time: "2:20 PM", taken: false },
  ];
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <Frame footer="The real system books against Postgres with a double-booking constraint, then queues the confirmation and both reminders through approved templates.">
      <p className="text-[13px] text-ink-soft">Dr. Rao · Thursday · 20-minute slots</p>
      <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {slots.map((slot) => (
          <button
            key={slot.time}
            type="button"
            disabled={slot.taken}
            onClick={() => setSelected(slot.time)}
            className={cn(
              "border px-2 py-2 font-mono text-[11px] transition-colors",
              slot.taken
                ? "cursor-not-allowed border-ink/10 text-ink/25 line-through"
                : selected === slot.time
                  ? "border-pine bg-pine text-bone"
                  : "border-ink/20 text-ink hover:border-ink/60",
            )}
          >
            {slot.taken ? `${slot.time} taken` : slot.time}
          </button>
        ))}
      </div>
      {selected ? (
        <div className="mt-3 border border-open/30 bg-open/[0.05] p-3 text-[12px] leading-relaxed text-ink-soft">
          <p className="flex items-center gap-1.5 font-medium text-open">
            <Check className="h-3.5 w-3.5" aria-hidden="true" /> Held for {selected}
          </p>
          <p className="mt-1.5">
            If this patient has SMS consent: confirmation now, reminder at 24 hours, reminder at 2
            hours. No consent → the visit still books, nothing is texted, and the front desk sees why.
          </p>
          <p className="mt-1.5 text-ink-mute">
            If two people pick the same slot, the database rejects the second and the UI offers the
            next three openings.
          </p>
        </div>
      ) : (
        <p className="mt-3 text-[12px] text-ink-mute">Choose a slot to see what would be queued.</p>
      )}
    </Frame>
  );
}

function JourneyDemo() {
  const [ran, setRan] = useState(false);

  return (
    <Frame footer="Severity for a received result comes from the lab's flag through a clinician-created routing rule. The agent never reads or shows result text.">
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-ink-soft">Four orders on one patient&apos;s journey.</p>
        <button
          type="button"
          onClick={() => setRan(true)}
          className="inline-flex items-center gap-1.5 border border-accent/40 bg-accent/[0.07] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-accent-text"
        >
          <Play className="h-3 w-3" aria-hidden="true" /> {ran ? "Run again" : "Run detective"}
        </button>
      </div>
      <ul className="mt-3 space-y-1.5">
        {JOURNEY_ORDERS.map((order) => {
          const overdue = order.status !== "reviewed" && order.days > order.expected;
          const severity = !ran
            ? null
            : order.flag === "abnormal"
              ? "High · routing rule"
              : overdue
                ? "Warn · overdue"
                : "No finding";
          return (
            <li
              key={order.id}
              className={cn(
                "flex flex-wrap items-center gap-2 border px-2.5 py-2",
                ran && severity && severity !== "No finding"
                  ? order.flag === "abnormal"
                    ? "border-accent/40 bg-accent/[0.05]"
                    : "border-ink/25 bg-bone"
                  : "border-ink/10",
              )}
            >
              <span className="min-w-0 flex-1 text-[12px] text-ink">{order.label}</span>
              <span className="font-mono text-[9.5px] uppercase tracking-[0.06em] text-ink-mute">
                {order.status}
              </span>
              {severity ? (
                <span
                  className={cn(
                    "font-mono text-[9px] uppercase tracking-[0.06em]",
                    severity.startsWith("High") ? "text-accent-text" : "text-ink-mute",
                  )}
                >
                  {severity}
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
      {ran ? (
        <p className="mt-2 text-[11.5px] leading-relaxed text-ink-mute">
          Two loops found: a missing lab report and an unreviewed abnormal imaging result. Each becomes
          a task or an approval — never a message sent on its own.
        </p>
      ) : null}
    </Frame>
  );
}

function NoShowDemo() {
  const [state, setState] = useState<"idle" | "held" | "accepted">("idle");

  return (
    <Frame footer="The hold is a provisional appointment that blocks the slot. An expired hold is cancelled automatically and the same time is offered to the next match.">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] text-ink">2:20 PM with Dr. Ortiz just opened</p>
          <p className="text-[12px] text-ink-mute">3 waitlist patients match this window. Oldest request first.</p>
        </div>
        {state === "idle" ? (
          <button
            type="button"
            onClick={() => setState("held")}
            className="shrink-0 border border-ink/20 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ink hover:border-ink/60"
          >
            Offer slot
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setState("idle")}
            className="shrink-0 border border-ink/20 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-mute"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
          </button>
        )}
      </div>

      {state !== "idle" ? (
        <div className="mt-3 space-y-2">
          <div className="phone-bubble-out ml-auto max-w-[85%] px-3 py-2 text-[12px] leading-relaxed">
            A slot opened with Dr. Ortiz on Thu 2:20 PM. Reply YES within 30 minutes to take it.
            Reply STOP to opt out.
          </div>
          <p className="flex items-center gap-1.5 text-[11px] text-accent-text">
            <Clock3 className="h-3 w-3" aria-hidden="true" /> Held for 30:00 — no other patient can
            book it.
          </p>
          {state === "held" ? (
            <button
              type="button"
              onClick={() => setState("accepted")}
              className="border border-ink/20 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ink hover:border-ink/60"
            >
              Simulate a YES reply
            </button>
          ) : (
            <p className="flex items-center gap-1.5 text-[12px] text-open">
              <Check className="h-3.5 w-3.5" aria-hidden="true" /> Booked and confirmed. The waitlist
              entry is marked booked; the hold is gone.
            </p>
          )}
        </div>
      ) : (
        <p className="mt-3 text-[11.5px] text-ink-mute">
          Every offer requires an approved template and SMS consent. Without consent, the front desk
          gets a call task instead.
        </p>
      )}
    </Frame>
  );
}

function RevenueDemo() {
  const [included, setIncluded] = useState<string[]>(LEAKS.map((leak) => leak.id));
  const total = LEAKS.filter((leak) => included.includes(leak.id)).reduce((sum, leak) => sum + leak.cents, 0);

  return (
    <Frame footer="Approving a correction records the decision and the proposed values. A biller applies it; the system never changes an amount or submits a claim.">
      <div className="flex items-end justify-between border-b border-ink/10 pb-2">
        <span className="dash-label">Estimated leakage this month</span>
        <span className="readout text-[1.6rem] leading-none text-accent-text">{money(total)}</span>
      </div>
      <ul className="mt-2 space-y-1">
        {LEAKS.map((leak) => (
          <li key={leak.id}>
            <label className="flex cursor-pointer items-center gap-2 border-b border-ink/10 py-1.5 text-[12px] last:border-0">
              <input
                type="checkbox"
                checked={included.includes(leak.id)}
                onChange={(event) =>
                  setIncluded((previous) =>
                    event.target.checked
                      ? [...previous, leak.id]
                      : previous.filter((id) => id !== leak.id),
                  )
                }
                className="h-3.5 w-3.5 accent-[#5EE6A0]"
              />
              <span className="min-w-0 flex-1 text-ink-soft">{leak.label}</span>
              <span className="readout text-[11px] text-ink">{money(leak.cents)}</span>
            </label>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[11px] leading-relaxed text-ink-mute">
        The demo data is planted to total exactly {money(480000)}: six unbilled visits, eight missing
        codes, three duplicates and two duration reviews.
      </p>
    </Frame>
  );
}

function SummaryDemo() {
  const [generated, setGenerated] = useState(false);
  const metrics = [
    ["Visits", "18"],
    ["No-shows", "2"],
    ["New patients", "4"],
    ["Billed", "$5,940"],
    ["Collected", "$4,215"],
    ["Open loops", "27"],
  ];

  return (
    <Frame footer="With AI enabled the model receives only this JSON. Every number in its output is checked against the input; one ungrounded number and the template narrative ships instead.">
      <div className="grid grid-cols-3 gap-1.5">
        {metrics.map(([label, value]) => (
          <div key={label} className="border border-ink/10 p-2">
            <span className="dash-label">{label}</span>
            <span className="readout mt-0.5 block text-[15px] text-ink">{value}</span>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setGenerated(true)}
        className="mt-3 inline-flex items-center gap-1.5 border border-accent/40 bg-accent/[0.07] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-accent-text"
      >
        <Play className="h-3 w-3" aria-hidden="true" /> Generate summary
      </button>
      {generated ? (
        <p className="mt-3 border-l-2 border-l-accent bg-bone/60 p-3 text-[12.5px] leading-relaxed text-ink-soft">
          Yesterday the clinic completed 18 visits, with 2 no-shows and 4 new patients seen. Billing
          issued $5,940 and collected $4,215. There are 27 open journey loops and 6 items waiting for
          approval. The most urgent item is a critical lab result that has not been reviewed. All
          figures come from the clinic database, not from a language model.
        </p>
      ) : (
        <p className="mt-2 text-[11.5px] text-ink-mute">
          Template mode writes this paragraph with zero model cost. AI mode only smooths it.
        </p>
      )}
    </Frame>
  );
}
