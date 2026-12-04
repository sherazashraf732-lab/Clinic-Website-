import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock3, Play } from "lucide-react";
import { DashHeader, Empty, MiniTrace, Panel, SeverityBadge, Stat } from "@/components/dashboard/ui";
import {
  appointmentsBetween,
  clinic,
  clinicianName,
  latestRun,
  openFindings,
  patientName,
  pendingApprovals,
} from "@/lib/db/repo";
import { clinicNow, getDb } from "@/lib/db/mock-store";
import { startOfDay, endOfDay, dateKey, formatClock } from "@/lib/agents/clock";
import { agents } from "@/lib/agents";
import { formatDateLong } from "@/lib/agents/clock";
import { runAgentAction } from "../actions";
import { dueLabel, relative, timeLabel } from "@/lib/dashboard/format";
import type { Severity } from "@/lib/db/types";

export const metadata = { title: "Today" };

export default function TodayPage({
  searchParams,
}: {
  searchParams: { denied?: string };
}) {
  const now = clinicNow();
  const clinicRow = clinic();
  const timezone = clinicRow.timezone;
  const from = startOfDay(now, timezone);
  const to = endOfDay(now, timezone);
  const appointments = appointmentsBetween(from.toISOString(), to.toISOString());
  const db = getDb();

  const todayFindings = openFindings(5);
  const approvals = pendingApprovals();
  // Open tasks are deduped by role + title, matching the agent runner, so a
  // store seeded before the runner fix never shows the same task twice.
  const seenTasks = new Set<string>();
  const tasks = db.tasks
    .filter((t) => t.status === "open")
    .filter((t) => {
      const key = `${t.assigned_role}:${t.title}`;
      if (seenTasks.has(key)) return false;
      seenTasks.add(key);
      return true;
    });
  const runs = agents.map((agent) => ({ agent, run: latestRun(agent.key) }));

  const checkedIn = appointments.filter((a) => a.status === "checked_in").length;
  const waiting = appointments.filter(
    (a) => a.status === "confirmed" || a.status === "scheduled",
  ).length;
  const completed = appointments.filter((a) => a.status === "completed").length;
  const noShows = appointments.filter((a) => a.status === "no_show").length;
  const upcoming = appointments
    .filter((a) => new Date(a.starts_at) >= now && a.status !== "cancelled")
    .slice(0, 8);

  return (
    <div>
      {searchParams.denied ? (
        <p
          role="status"
          className="mb-4 border border-accent/30 bg-accent/[0.07] px-3 py-2 text-[12.5px] text-accent-text"
        >
          Your role does not have access to that page. Ask the owner if you need it.
        </p>
      ) : null}
      <DashHeader
        eyebrow={`Today · ${formatDateLong(now, timezone)}`}
        title="The day, in one place"
        description="Live schedule, the five newest findings and everything waiting on a person. Numbers come straight from the clinic database."
        actions={
          <form action={runAgentAction}>
            <input type="hidden" name="key" value="all" />
            <button
              type="submit"
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-accent/40 bg-accent/[0.07] px-3 font-mono text-[10px] uppercase tracking-[0.1em] text-accent-text hover:bg-accent/15"
            >
              <Play className="h-3 w-3" aria-hidden="true" /> Run all agents
            </button>
          </form>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-5">
        <Stat label="Scheduled" value={appointments.length} sub="today" />
        <Stat label="Checked in" value={checkedIn} tone="open" sub="in the building" />
        <Stat label="Waiting" value={waiting} sub="upcoming or not arrived" />
        <Stat label="Completed" value={completed} sub="seen today" />
        <Stat
          label="No-shows"
          value={noShows}
          tone={noShows ? "urgent" : "default"}
          sub="recovery agent watching"
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <div className="space-y-4">
          <Panel
            title="Next up"
            action={
              <Link href="/dashboard/appointments" className="dash-label hover:text-ink">
                Full schedule →
              </Link>
            }
          >
            {upcoming.length === 0 ? (
              <Empty>No more visits scheduled today. The schedule is clear.</Empty>
            ) : (
              <ul className="divide-y divide-ink/10">
                {upcoming.map((appointment) => (
                  <li key={appointment.id} className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
                    <span className="readout w-16 shrink-0 pt-0.5 text-[13px] text-ink">
                      {timeLabel(appointment.starts_at, timezone)}
                    </span>
                    <span
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                      style={{
                        background: db.clinicians.find((c) => c.id === appointment.clinician_id)?.color,
                      }}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1">
                      <Link
                        href={`/dashboard/patients/${appointment.patient_id}`}
                        className="text-[13.5px] text-ink hover:text-accent-text"
                      >
                        {patientName(appointment.patient_id)}
                      </Link>
                      <span className="block text-[11.5px] text-ink-mute">
                        {appointment.reason} · {clinicianName(appointment.clinician_id)}
                      </span>
                    </span>
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-ink-mute">
                      {appointment.status.replace("_", " ")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel
            title="Newest findings"
            action={
              <Link href="/dashboard/journeys" className="dash-label hover:text-ink">
                All open loops →
              </Link>
            }
          >
            {todayFindings.length === 0 ? (
              <Empty>No open findings. Run the agents to check again.</Empty>
            ) : (
              <ul className="divide-y divide-ink/10">
                {todayFindings.map((finding) => (
                  <li key={finding.id} className="flex items-start gap-2.5 py-2.5 first:pt-0 last:pb-0">
                    <SeverityBadge severity={finding.severity as Severity} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] leading-snug text-ink">{finding.summary}</span>
                      <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.08em] text-ink-mute">
                        {finding.agent_key} · {relative(finding.created_at, now)}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Front-desk tasks">
            {tasks.length === 0 ? (
              <Empty>No open tasks. Everything the agents raised has a decision.</Empty>
            ) : (
              <ul className="divide-y divide-ink/10">
                {tasks.slice(0, 6).map((task) => (
                  <li key={task.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                    <span>
                      <span className="block text-[13px] text-ink">{task.title}</span>
                      <span className="block text-[11.5px] text-ink-mute">
                        {task.assigned_role.replace("_", " ")} · {dueLabel(task.due_at, now)}
                      </span>
                    </span>
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-ink-mute">
                      {task.priority}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="Approvals waiting">
            <div className="flex items-end justify-between">
              <span className="readout text-[2.6rem] leading-none text-accent-text">{approvals.length}</span>
              <Link
                href="/dashboard/approvals"
                className="inline-flex items-center gap-1 border border-ink/20 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-ink hover:border-ink/50"
              >
                Open inbox <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
            <p className="mt-2 text-[12px] text-ink-mute">
              Nothing leaves the clinic without a decision here — except reminders from approved
              templates, and only with SMS consent.
            </p>
          </Panel>

          <Panel title="Agent activity">
            <ul className="space-y-3">
              {runs.map(({ agent, run }) => (
                <li key={agent.key} className="flex items-start justify-between gap-2">
                  <span>
                    <span className="block text-[12.5px] text-ink">{agent.name}</span>
                    <span className="readout block text-[10px] text-ink-mute">
                      {run
                        ? `${run.status} · ${run.stats.new_findings ?? 0} new · ${relative(
                            run.started_at,
                            now,
                          )}`
                        : "not run yet"}
                    </span>
                  </span>
                  <span
                    className={`mt-1 h-1.5 w-1.5 rounded-full ${
                      run?.status === "failed" ? "bg-[#972c18]" : "bg-open"
                    }`}
                    aria-hidden="true"
                  />
                </li>
              ))}
            </ul>
            <Link
              href="/dashboard/agents"
              className="mt-3 inline-flex items-center gap-1 border-t border-ink/10 pt-2.5 text-[11px] text-ink-mute hover:text-accent-text"
            >
              Agent controls <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </Panel>

          <Panel title={`Waitlist · ${db.waitlist_entries.filter((w) => w.status === "waiting").length} waiting`}>
            <ul className="space-y-2">
              {db.waitlist_entries
                .filter((entry) => entry.status !== "removed")
                .slice(0, 4)
                .map((entry) => (
                  <li key={entry.id} className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="truncate text-ink">{patientName(entry.patient_id)}</span>
                    <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-ink-mute">
                      {entry.status}
                    </span>
                  </li>
                ))}
            </ul>
            <Link
              href="/dashboard/no-shows"
              className="mt-3 inline-flex items-center gap-1 text-[11px] text-ink-mute hover:text-accent-text"
            >
              Waitlist and no-show patterns <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </Panel>

          <div className="grid-paper border border-ink/10 p-3.5">
            <div className="flex items-center justify-between">
              <span className="dash-label">Clinic clock</span>
              <MiniTrace />
            </div>
            <p className="readout mt-2 text-[1.5rem] leading-none text-ink">
              {formatClock(now, timezone)}
            </p>
            <p className="mt-1 text-[11px] text-ink-mute">
              {dateKey(now, timezone)} · {timezone}
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-ink-mute">
              <CheckCircle2 className="h-3 w-3 text-open" aria-hidden="true" /> Audit logging active
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-[11px] text-ink-mute">
              <Clock3 className="h-3 w-3" aria-hidden="true" /> Quiet hours 9 PM – 8 AM enforced
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
