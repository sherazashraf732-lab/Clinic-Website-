import Link from "next/link";
import { Play } from "lucide-react";
import { DashHeader, Empty, Panel, SeverityBadge, Stat } from "@/components/dashboard/ui";
import { getDb, clinicNow } from "@/lib/db/mock-store";
import { clinic } from "@/lib/db/repo";
import { requireSession } from "@/lib/auth/server";
import { buildMetrics, templateNarrative } from "@/lib/agents/summary/rules";
import { money } from "@/lib/dashboard/format";
import { PrintButton } from "@/components/dashboard/PrintButton";
import { runAgentAction } from "../../actions";
import type { Severity } from "@/lib/db/types";

export const metadata = { title: "Owner summary" };

export default function SummaryPage() {
  requireSession();
  const db = getDb();
  const now = clinicNow();
  const clinicRow = clinic();
  const metrics = buildMetrics(db, now, clinicRow.timezone);
  const stored = db.daily_summaries.find((row) => row.for_date === metrics.date);
  const narrative = stored?.narrative ?? templateNarrative(metrics);
  const loops = Object.values(metrics.openLoops).reduce((sum, count) => sum + count, 0);
  const maxVisits = Math.max(1, ...metrics.trend7d.map((point) => point.visits));

  return (
    <div className="print:text-black">
      <DashHeader
        eyebrow={`Owner Daily Summary · ${metrics.date}`}
        title="Yesterday, in plain English"
        description="Every number is computed from the clinic database. When AI is enabled it receives only this JSON and can add no number that is not already here."
        actions={
          <>
            <PrintButton />
            <form action={runAgentAction}>
              <input type="hidden" name="key" value="summary" />
              <button className="inline-flex min-h-[34px] items-center gap-1.5 border border-accent/40 bg-accent/[0.07] px-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-accent-text hover:bg-accent/15">
                <Play className="h-3 w-3" aria-hidden="true" /> Generate now
              </button>
            </form>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3 xl:grid-cols-6">
        <Stat label="Visits" value={metrics.visitsCompleted} sub="completed yesterday" />
        <Stat label="No-shows" value={metrics.noShows} tone={metrics.noShows ? "urgent" : "default"} />
        <Stat label="New patients" value={metrics.newPatients} />
        <Stat label="Billed" value={money(metrics.billedCents)} sub="issued yesterday" />
        <Stat label="Collected" value={money(metrics.collectedCents)} tone="open" />
        <Stat label="Open loops" value={loops} tone={loops ? "accent" : "default"} sub={`${metrics.pendingApprovals} approvals pending`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Panel
          title={stored ? `Narrative · ${stored.delivered_at ? "emailed to owner" : "draft"}` : "Narrative · template fallback"}
        >
          <p className="max-w-prose text-[14px] leading-[1.8] text-ink-soft">{narrative}</p>
          <p className="mt-3 border-t border-ink/10 pt-2 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
            {stored ? "Stored in daily_summaries · " : "Generated on request · "}
            numbers only from SQL
          </p>
        </Panel>

        <Panel title="Top urgent items">
          {metrics.urgentItems.length === 0 ? (
            <Empty>Nothing urgent was flagged in the last run.</Empty>
          ) : (
            <ul className="space-y-2.5">
              {metrics.urgentItems.map((item) => (
                <li key={item.title} className="border-b border-ink/10 pb-2 last:border-0 last:pb-0">
                  <div className="flex items-center gap-1.5">
                    <SeverityBadge severity={item.severity as Severity} />
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-ink-mute">
                      {item.kind.replaceAll("_", " ")}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] leading-snug text-ink-soft">{item.title}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1.1fr]">
        <Panel title="Open loops by kind">
          {Object.keys(metrics.openLoops).length === 0 ? (
            <Empty>No open loops.</Empty>
          ) : (
            <ul className="space-y-1.5">
              {Object.entries(metrics.openLoops)
                .sort((a, b) => b[1] - a[1])
                .map(([kind, count]) => (
                  <li key={kind} className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="capitalize text-ink-soft">{kind.replaceAll("_", " ")}</span>
                    <span className="readout text-ink">{count}</span>
                  </li>
                ))}
            </ul>
          )}
          <Link
            href="/dashboard/journeys"
            className="mt-3 inline-block border-t border-ink/10 pt-2 text-[11px] text-ink-mute hover:text-accent-text"
          >
            Open the journey board →
          </Link>
        </Panel>

        <Panel title="7-day trend">
          <table className="dash-table">
            <thead>
              <tr>
                <th>Day</th>
                <th>Visits</th>
                <th>No-shows</th>
                <th>New</th>
                <th className="text-right">Billed</th>
              </tr>
            </thead>
            <tbody>
              {metrics.trend7d.map((point) => (
                <tr key={point.date}>
                  <td className="readout text-[11px] text-ink-mute">{point.date.slice(5)}</td>
                  <td>
                    <span className="flex items-center gap-1.5">
                      <span className="readout text-[11px] text-ink">{point.visits}</span>
                      <span className="h-1.5 w-12 bg-panel">
                        <span
                          className="block h-1.5 bg-pine"
                          style={{ width: `${(point.visits / maxVisits) * 100}%` }}
                        />
                      </span>
                    </span>
                  </td>
                  <td className="readout text-[11px] text-ink-mute">{point.noShows}</td>
                  <td className="readout text-[11px] text-ink-mute">{point.newPatients}</td>
                  <td className="readout text-right text-[11px] text-ink-mute">
                    {money(point.billedCents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>

      <p className="mt-3 max-w-3xl text-[11px] leading-relaxed text-ink-mute">
        In demo mode the summary email lands in the outbox, addressed to the owner. With{" "}
        <code className="readout">AI_PROVIDER=anthropic</code> the model writes only this paragraph;
        every emitted number is checked against the metrics JSON and the template is used if any
        number is not present.
      </p>
    </div>
  );
}
