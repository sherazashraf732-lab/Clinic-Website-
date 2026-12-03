import { DashHeader, Empty, Panel, Stat } from "@/components/dashboard/ui";
import { getDb, clinicNow } from "@/lib/db/mock-store";
import { clinic, clinicianName, patientName } from "@/lib/db/repo";
import { requireSession } from "@/lib/auth/server";
import { noShowPatterns } from "@/lib/agents/noshow/rules";
import { dateTimeLabel } from "@/lib/dashboard/format";
import { completeTaskAction } from "../../actions";
import Link from "next/link";

export const metadata = { title: "No-show recovery" };

export default function NoShowsPage() {
  requireSession();
  const db = getDb();
  const now = clinicNow();
  const timezone = clinic().timezone;
  const patterns = noShowPatterns({ appointments: db.appointments, now, timezone, days: 90 });
  const waitlist = db.waitlist_entries
    .slice()
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
  const waitlistTasks = db.tasks.filter(
    (task) => task.status === "open" && /waitlist|missing|confirm|lateness|late|no-show/i.test(task.title),
  );

  const maxWeekday = Math.max(1, ...patterns.byWeekday.map((day) => day.rate));

  return (
    <div>
      <DashHeader
        eyebrow="No-Show Recovery"
        title="Attendance and the waitlist"
        description="A missed visit is a scheduling fact, never a judgment. The agent drafts a warm reschedule, offers the slot to the waitlist, and flags patterns for a call — not a penalty."
      />

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <Stat label="No-show rate" value={`${patterns.overallRate}%`} tone="accent" sub="last 90 days" />
        <Stat label="Missed visits" value={patterns.totalMissed} sub={`of ${patterns.totalVisits} visits`} />
        <Stat label="Waitlist waiting" value={waitlist.filter((w) => w.status === "waiting").length} />
        <Stat label="Holds active" value={waitlist.filter((w) => w.status === "offered").length} sub="30-minute expiry" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Rate by weekday">
          <ul className="space-y-2">
            {patterns.byWeekday.map((day) => (
              <li key={day.label} className="flex items-center gap-2 text-[12px]">
                <span className="w-8 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-mute">
                  {day.label}
                </span>
                <span className="h-2 flex-1 bg-panel">
                  <span
                    className="block h-2 bg-accent"
                    style={{ width: `${Math.max(2, (day.rate / maxWeekday) * 100)}%` }}
                  />
                </span>
                <span className="readout w-14 text-right text-[11px] text-ink">{day.rate}%</span>
                <span className="w-10 text-right text-[10px] text-ink-mute">{day.missed}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 border-t border-ink/10 pt-2 text-[11px] text-ink-mute">
            Monday mornings historically run higher; the scheduler confirms those visits first.
          </p>
        </Panel>

        <Panel title="By hour and visit type">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="dash-label mb-1">Hour</p>
              <ul className="space-y-1">
                {patterns.byHour.slice(0, 6).map((hour) => (
                  <li key={hour.hour} className="flex justify-between text-[11.5px]">
                    <span className="readout text-ink-soft">{String(hour.hour).padStart(2, "0")}:00</span>
                    <span className="readout text-ink">{hour.rate}%</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="dash-label mb-1">Visit type</p>
              <ul className="space-y-1">
                {patterns.byType.map((type) => (
                  <li key={type.type} className="flex justify-between text-[11.5px]">
                    <span className="text-ink-soft">{type.type}</span>
                    <span className="readout text-ink">{type.rate}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-3 border-t border-ink/10 pt-2 text-[11px] text-ink-mute">
            Clinician view:{" "}
            {patterns.byClinician
              .map((row) => `${clinicianName(row.clinicianId).replace("Dr. ", "")} ${row.rate}%`)
              .join(" · ")}
          </p>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Panel title="Waitlist">
          {waitlist.length === 0 ? (
            <Empty>No waitlist entries.</Empty>
          ) : (
            <div className="overflow-x-auto">
              <table className="dash-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Window</th>
                    <th>Notes</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {waitlist.map((entry) => (
                    <tr key={entry.id}>
                      <td>
                        <Link href={`/dashboard/patients/${entry.patient_id}`} className="text-[12.5px] text-ink hover:text-accent-text">
                          {patientName(entry.patient_id)}
                        </Link>
                      </td>
                      <td className="readout whitespace-nowrap text-[10.5px] text-ink-mute">
                        {dateTimeLabel(entry.earliest)} – {dateTimeLabel(entry.latest)}
                      </td>
                      <td className="text-[11.5px] text-ink-mute">{entry.notes}</td>
                      <td>
                        <span className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-ink-mute">
                          {entry.status}
                        </span>
                        {entry.status === "offered" && entry.offer_expires_at ? (
                          <span className="readout block text-[9.5px] text-accent-text">
                            hold until {dateTimeLabel(entry.offer_expires_at)}
                          </span>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="mt-2 border-t border-ink/10 pt-2 text-[11px] text-ink-mute">
            The first YES in the outbox books the held slot. A hold expires after 30 minutes and the
            next patient is offered the same time.
          </p>
        </Panel>

        <Panel title="Call tasks">
          {waitlistTasks.length === 0 ? (
            <Empty>No attendance-related tasks open.</Empty>
          ) : (
            <ul className="divide-y divide-ink/10">
              {waitlistTasks.slice(0, 8).map((task) => (
                <li key={task.id} className="flex items-start gap-2 py-2.5 first:pt-0 last:pb-0">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] text-ink">{task.title}</span>
                    <span className="block text-[11px] leading-snug text-ink-mute">{task.detail}</span>
                  </span>
                  <form action={completeTaskAction}>
                    <input type="hidden" name="id" value={task.id} />
                    <button className="border border-ink/20 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-ink-soft hover:border-ink/60">
                      Done
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Patients with two or more missed visits in 90 days" className="mt-4">
        {patterns.repeatPatients.length === 0 ? (
          <Empty>None. No one has missed two visits in the last 90 days.</Empty>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {patterns.repeatPatients.map((row) => (
              <li key={row.patientId}>
                <Link
                  href={`/dashboard/patients/${row.patientId}`}
                  className="inline-flex items-center gap-2 border border-ink/15 px-2 py-1 text-[12px] text-ink hover:border-ink/40"
                >
                  {patientName(row.patientId)}
                  <span className="readout text-[10px] text-accent-text">{row.missed} missed</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-[11px] text-ink-mute">
          The agent creates a friendly call task. It never suggests discharge, fees or penalties.
        </p>
      </Panel>
    </div>
  );
}
