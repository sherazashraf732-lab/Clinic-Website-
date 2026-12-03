"use client";

import { useEffect, useState } from "react";
import { Clock3, FastForward, RotateCcw, Play } from "lucide-react";
import { advanceTimeAction, jumpClockAction, resetDemoAction, runAgentAction } from "@/app/(dashboard)/actions";

/**
 * Simulated clinic clock + time travel. The demo's 7-minute path needs a week of
 * agent work, so advancing the clock also runs every agent.
 */
export function DemoClock({
  initialIso,
  offsetMs,
  owner,
  demo,
}: {
  initialIso: string;
  offsetMs: number;
  owner: boolean;
  demo: boolean;
}) {
  const [now, setNow] = useState(() => new Date(initialIso));

  useEffect(() => {
    setNow(new Date(initialIso));
    const id = window.setInterval(() => setNow(new Date(Date.now() + offsetMs)), 30_000);
    return () => window.clearInterval(id);
  }, [initialIso, offsetMs]);

  const label = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(now);

  if (!demo) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 border border-ink/15 px-2 py-1.5">
        <Clock3 className="h-3 w-3 text-accent" aria-hidden="true" />
        <span className="readout text-[11px] text-ink" aria-live="polite">
          {label}
        </span>
        {offsetMs !== 0 ? (
          <span className="readout text-[9px] uppercase tracking-[0.1em] text-accent-text">
            simulated
          </span>
        ) : null}
      </span>

      <div className="flex items-center gap-1" role="group" aria-label="Time travel">
        {[
          { amount: "1h", label: "+1h" },
          { amount: "1d", label: "+1d" },
          { amount: "1w", label: "+1w" },
        ].map((step) => (
          <form key={step.amount} action={advanceTimeAction}>
            <input type="hidden" name="amount" value={step.amount} />
            <button
              type="submit"
              className="inline-flex min-h-[32px] items-center gap-1 border border-ink/15 px-2 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft hover:border-ink/40 hover:text-ink"
              title={`Advance ${step.amount} and run all agents`}
            >
              <FastForward className="h-3 w-3" aria-hidden="true" />
              {step.label}
            </button>
          </form>
        ))}
        <form action={runAgentAction}>
          <input type="hidden" name="key" value="all" />
          <button
            type="submit"
            className="inline-flex min-h-[32px] items-center gap-1 border border-accent/40 bg-accent/[0.07] px-2 font-mono text-[10px] uppercase tracking-[0.08em] text-accent-text hover:bg-accent/15"
          >
            <Play className="h-3 w-3" aria-hidden="true" />
            Run agents
          </button>
        </form>
      </div>

      {offsetMs !== 0 ? (
        <form action={jumpClockAction}>
          <input type="hidden" name="offset" value="0" />
          <button
            type="submit"
            className="inline-flex min-h-[32px] items-center gap-1 border border-ink/15 px-2 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-mute hover:text-ink"
            title="Return to real time"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Real time
          </button>
        </form>
      ) : null}

      {owner ? (
        <form action={resetDemoAction}>
          <button
            type="submit"
            className="inline-flex min-h-[32px] items-center gap-1 border border-ink/15 px-2 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-mute hover:border-[#972c18]/40 hover:text-[#972c18]"
            title="Wipe and reseed the demo clinic (owner only)"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset demo
          </button>
        </form>
      ) : null}
    </div>
  );
}
