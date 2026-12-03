import Link from "next/link";
import { Play } from "lucide-react";
import { DashHeader, Empty, Panel, SeverityBadge } from "@/components/dashboard/ui";
import { getDb, clinicNow } from "@/lib/db/mock-store";
import { requireSession } from "@/lib/auth/server";
import { relative } from "@/lib/dashboard/format";
import {
  runAgentAction,
  saveAgentSettingsAction,
  toggleAgentAction,
} from "../../actions";
import type { Severity } from "@/lib/db/types";

export const metadata = { title: "Agents" };

export default function AgentsPage({
  searchParams,
}: {
  searchParams: { denied?: string; invalid?: string };
}) {
  const session = requireSession();
  const db = getDb();
  const now = clinicNow();
  const owner = session.role === "owner";

  return (
    <div>
      <DashHeader
        eyebrow="Agent operations"
        title="Five agents, one approval gate"
        description="Detection is deterministic code. Owners can pause an agent or change its thresholds; no agent can decide anything clinical."
        actions={
          <form action={runAgentAction}>
            <input type="hidden" name="key" value="all" />
            <button className="inline-flex min-h-[34px] items-center gap-1.5 border border-accent/40 bg-accent/[0.07] px-2.5 font-mono text-[10px] uppercase tracking-[0.1em] text-accent-text hover:bg-accent/15">
              <Play className="h-3 w-3" aria-hidden="true" /> Run all agents
            </button>
          </form>
        }
      />

      {searchParams.denied ? (
        <p role="alert" className="mb-3 border border-[#972c18]/30 bg-[#fdf5f3] px-3 py-2 text-[12px] text-[#972c18]">
          Only the practice owner can change agent settings.
        </p>
      ) : null}
      {searchParams.invalid ? (
        <p role="alert" className="mb-3 border border-accent/40 bg-accent/[0.06] px-3 py-2 text-[12px] text-accent-text">
          Thresholds must be whole days between 1 and 90.
        </p>
      ) : null}

      <div className="grid gap-3 xl:grid-cols-2">
        {db.agents.map((agent) => {
          const runs = db.agent_runs
            .filter((run) => run.agent_key === agent.key)
            .sort((a, b) => b.started_at.localeCompare(a.started_at))
            .slice(0, 3);
          const latest = runs[0];
          const findings = db.agent_findings.filter(
            (finding) => finding.agent_key === agent.key && finding.status === "open",
          );
          const thresholds =
            (agent.settings.thresholds as { lab?: number; imaging?: number; referral?: number } | undefined) ??
            {};

          return (
            <section key={agent.key} className="dash-panel">
              <header className="flex flex-wrap items-start justify-between gap-2 border-b border-ink/10 px-3.5 py-2.5">
                <div>
                  <h2 className="text-[14px] font-semibold text-ink">{agent.name}</h2>
                  <p className="readout mt-0.5 text-[10px] text-ink-mute">
                    {agent.key} · cron {agent.schedule_cron}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.08em] ${
                      agent.enabled
                        ? "border-open/30 bg-open/[0.07] text-open"
                        : "border-ink/20 text-ink-mute"
                    }`}
                  >
                    <span className={`h-1 w-1 rounded-full ${agent.enabled ? "bg-open" : "bg-ink/30"}`} />
                    {agent.enabled ? "on" : "paused"}
                  </span>
                  {owner ? (
                    <form action={toggleAgentAction}>
                      <input type="hidden" name="key" value={agent.key} />
                      <input type="hidden" name="enabled" value={agent.enabled ? "false" : "true"} />
                      <button className="border border-ink/20 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-ink-soft hover:border-ink/50">
                        {agent.enabled ? "Pause" : "Enable"}
                      </button>
                    </form>
                  ) : null}
                </div>
              </header>

              <div className="grid gap-3 p-3.5 sm:grid-cols-[1fr_auto]">
                <div>
                  <p className="dash-label">Latest run</p>
                  {latest ? (
                    <p className="mt-1 text-[12px] text-ink-soft">
                      <span className="capitalize">{latest.status}</span> ·{" "}
                      {latest.stats.new_findings ?? 0} new findings ·{" "}
                      {latest.stats.approvals ?? 0} approvals ·{" "}
                      {latest.finished_at ? relative(latest.finished_at, now) : "running"}
                    </p>
                  ) : (
                    <p className="mt-1 text-[12px] text-ink-mute">Not run yet.</p>
                  )}
                  <p className="mt-2 text-[11px] text-ink-mute">
                    {findings.length} open findings ·{" "}
                    <Link href="/dashboard/approvals" className="text-accent-text hover:underline">
                      approvals
                    </Link>
                  </p>
                  {runs.length > 0 ? (
                    <ul className="mt-2 space-y-0.5">
                      {runs.map((run) => (
                        <li key={run.id} className="readout text-[10px] text-ink-mute">
                          {new Date(run.started_at).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                          })}{" "}
                          · {run.status} · {run.stats.findings ?? 0} found
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
                <form action={runAgentAction} className="self-start">
                  <input type="hidden" name="key" value={agent.key} />
                  <button className="inline-flex min-h-[32px] items-center gap-1 border border-ink/20 px-2 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft hover:border-ink/60 hover:text-ink">
                    <Play className="h-3 w-3" aria-hidden="true" /> Run now
                  </button>
                </form>
              </div>

              {owner && agent.key === "journey" ? (
                <form
                  action={saveAgentSettingsAction}
                  className="border-t border-ink/10 px-3.5 py-2.5"
                >
                  <input type="hidden" name="key" value="journey" />
                  <p className="dash-label">Report expected after (days)</p>
                  <div className="mt-1.5 flex flex-wrap items-end gap-2">
                    {[
                      { name: "lab_days", label: "Lab", value: thresholds.lab ?? 3 },
                      { name: "imaging_days", label: "Imaging", value: thresholds.imaging ?? 7 },
                      { name: "referral_days", label: "Referral note", value: thresholds.referral ?? 21 },
                    ].map((field) => (
                      <label key={field.name} className="block">
                        <span className="block text-[10.5px] text-ink-mute">{field.label}</span>
                        <input
                          type="number"
                          name={field.name}
                          min={1}
                          max={90}
                          defaultValue={field.value}
                          className="mt-0.5 h-8 w-16 border border-ink/15 bg-paper px-1.5 text-[12px]"
                        />
                      </label>
                    ))}
                    <button className="h-8 border border-ink/20 px-2 font-mono text-[9.5px] uppercase tracking-[0.06em] text-ink-soft hover:border-ink/60">
                      Save
                    </button>
                  </div>
                </form>
              ) : null}

              {findings.length > 0 ? (
                <ul className="border-t border-ink/10 px-3.5 py-2">
                  {findings.slice(0, 3).map((finding) => (
                    <li key={finding.id} className="flex items-start gap-2 py-1">
                      <SeverityBadge severity={finding.severity as Severity} />
                      <span className="min-w-0 flex-1 truncate text-[11.5px] text-ink-soft">
                        {finding.summary}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          );
        })}
      </div>

      <Panel title="Recent runs (all agents)" className="mt-4">
        {db.agent_runs.length === 0 ? (
          <Empty>No runs yet.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Started</th>
                  <th>Agent</th>
                  <th>Status</th>
                  <th>Findings</th>
                  <th>New</th>
                  <th>Approvals</th>
                  <th>Error</th>
                </tr>
              </thead>
              <tbody>
                {db.agent_runs
                  .slice()
                  .sort((a, b) => b.started_at.localeCompare(a.started_at))
                  .slice(0, 12)
                  .map((run) => (
                    <tr key={run.id}>
                      <td className="readout whitespace-nowrap text-[11px] text-ink-mute">
                        {relative(run.started_at, now)}
                      </td>
                      <td className="text-[12px] text-ink">{run.agent_key}</td>
                      <td className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-ink-mute">
                        {run.status}
                      </td>
                      <td className="readout text-[11px]">{run.stats.findings ?? 0}</td>
                      <td className="readout text-[11px]">{run.stats.new_findings ?? 0}</td>
                      <td className="readout text-[11px]">{run.stats.approvals ?? 0}</td>
                      <td className="text-[11px] text-[#972c18]">{run.error ?? "—"}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
