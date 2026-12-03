import Link from "next/link";
import { DashHeader, Empty, Panel, Stat } from "@/components/dashboard/ui";
import { ScheduleBoard, type BoardAppointment, type BoardClinician } from "@/components/dashboard/ScheduleBoard";
import { getDb, clinicNow } from "@/lib/db/mock-store";
import { clinic, patientName } from "@/lib/db/repo";
import { requireSession } from "@/lib/auth/server";
import { addDays, atLocalTime, dateKey, endOfDay, formatClock, startOfDay, zonedParts } from "@/lib/agents/clock";
import { openSlots, slotsForDay } from "@/lib/agents/scheduler/rules";
import { appointmentAction } from "../../actions";
import { dateTimeLabel, timeLabel } from "@/lib/dashboard/format";

export const metadata = { title: "Appointments" };

export default function AppointmentsPage({
  searchParams,
}: {
  searchParams: { date?: string; view?: string; error?: string };
}) {
  const session = requireSession();
  const db = getDb();
  const now = clinicNow();
  const timezone = clinic().timezone;
  const selectedKey = searchParams.date ?? dateKey(now, timezone);
  const selectedDay = atLocalTime(selectedKey, 12 * 60, timezone);
  const week = searchParams.view === "week";

  const dayAppointments = db.appointments
    .filter((a) => dateKey(new Date(a.starts_at), timezone) === selectedKey)
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));

  const openByClinician = db.clinicians.map((clinician) => {
    const schedule = db.schedules.find(
      (s) => s.clinician_id === clinician.id && s.weekday === zonedParts(selectedDay, timezone).weekday,
    );
    const all = schedule ? slotsForDay({ schedule, day: selectedDay, timezone }) : [];
    const open = schedule
      ? openSlots({
          slots: all,
          appointments: db.appointments,
          clinicianId: clinician.id,
          now,
          minLeadMinutes: 120,
        })
      : [];
    return { clinician, all, open };
  });

  const boardClinicians: BoardClinician[] = openByClinician.map(({ clinician, open }) => ({
    id: clinician.id,
    name: clinician.name,
    color: clinician.color,
    slots: open.map((slot) => ({ iso: slot.startsAt.toISOString(), label: slot.label })),
  }));

  const boardAppointments: BoardAppointment[] = dayAppointments.map((appointment) => ({
    id: appointment.id,
    startsAt: appointment.starts_at,
    endsAt: appointment.ends_at,
    timeLabel: timeLabel(appointment.starts_at, timezone),
    patientName: patientName(appointment.patient_id),
    reason: appointment.reason,
    status: appointment.status,
    clinicianId: appointment.clinician_id,
    color: db.clinicians.find((c) => c.id === appointment.clinician_id)?.color ?? "#9CB0A4",
  }));

  const times = Array.from(
    new Set([
      ...openByClinician.flatMap((row) => row.all.map((slot) => slot.label)),
      ...dayAppointments.map((a) => timeLabel(a.starts_at, timezone)),
    ]),
  );

  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const day = addDays(startOfDay(selectedDay, timezone), index);
    const key = dateKey(day, timezone);
    const rows = db.appointments.filter((a) => dateKey(new Date(a.starts_at), timezone) === key);
    return {
      key,
      label: new Date(day).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: timezone }),
      booked: rows.filter((a) => a.status !== "cancelled").length,
      noShows: rows.filter((a) => a.status === "no_show").length,
      open: db.clinicians.reduce((count, clinician) => {
        const schedule = db.schedules.find(
          (s) => s.clinician_id === clinician.id && s.weekday === zonedParts(day, timezone).weekday,
        );
        if (!schedule) return count;
        return (
          count +
          openSlots({
            slots: slotsForDay({ schedule, day, timezone }),
            appointments: db.appointments,
            clinicianId: clinician.id,
            now,
            minLeadMinutes: 120,
          }).length
        );
      }, 0),
    };
  });

  const previous = dateKey(addDays(selectedDay, -1), timezone);
  const next = dateKey(addDays(selectedDay, 1), timezone);
  const canEdit = session.role !== "billing";

  return (
    <div>
      <DashHeader
        eyebrow="Schedule"
        title={week ? "Week view" : new Date(selectedDay).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: timezone })}
        description="The database excludes overlapping visits. Drag a visit onto an open slot to move it; the same checks run again."
        actions={
          <>
            <Link href={`/dashboard/appointments?date=${selectedKey}`} className={`h-8 border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] ${week ? "border-ink/20 text-ink-soft" : "border-ink bg-ink text-bone"}`}>
              Day
            </Link>
            <Link href={`/dashboard/appointments?date=${selectedKey}&view=week`} className={`h-8 border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] ${week ? "border-ink bg-ink text-bone" : "border-ink/20 text-ink-soft"}`}>
              Week
            </Link>
          </>
        }
      />

      {searchParams.error ? (
        <p role="alert" className="mb-3 border border-accent/40 bg-accent/[0.06] px-3 py-2 text-[12px] text-accent-text">
          {searchParams.error}
        </p>
      ) : null}

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <Link
            href={`/dashboard/appointments?date=${week ? dateKey(addDays(selectedDay, -7), timezone) : previous}${week ? "&view=week" : ""}`}
            className="inline-flex h-8 items-center border border-ink/20 px-2 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft hover:border-ink/50"
          >
            ← Prev
          </Link>
          <Link
            href={`/dashboard/appointments${week ? "?view=week" : ""}`}
            className="inline-flex h-8 items-center border border-ink/20 px-2 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft hover:border-ink/50"
          >
            Today
          </Link>
          <Link
            href={`/dashboard/appointments?date=${week ? dateKey(addDays(selectedDay, 7), timezone) : next}${week ? "&view=week" : ""}`}
            className="inline-flex h-8 items-center border border-ink/20 px-2 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft hover:border-ink/50"
          >
            Next →
          </Link>
        </div>
        <span className="readout text-[11px] text-ink-mute">
          {dayAppointments.length} booked · {openByClinician.reduce((sum, row) => sum + row.open.length, 0)} open
        </span>
      </div>

      {week ? (
        <Panel>
          <table className="dash-table">
            <thead>
              <tr>
                <th>Day</th>
                <th>Booked</th>
                <th>Open</th>
                <th>No-shows</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {weekDays.map((day) => (
                <tr key={day.key}>
                  <td className="text-[12.5px] text-ink">{day.label}</td>
                  <td className="readout text-[12px]">{day.booked}</td>
                  <td className="readout text-[12px]">{day.open}</td>
                  <td className={`readout text-[12px] ${day.noShows ? "text-[#972c18]" : ""}`}>
                    {day.noShows}
                  </td>
                  <td>
                    <Link href={`/dashboard/appointments?date=${day.key}`} className="text-[11px] text-accent-text hover:underline">
                      Open day
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      ) : (
        <Panel title="Day board">
          <ScheduleBoard
            clinicians={boardClinicians}
            appointments={boardAppointments}
            times={times}
            canEdit={canEdit}
          />
        </Panel>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
        <Stat label="Checked in" value={dayAppointments.filter((a) => a.status === "checked_in").length} />
        <Stat label="Completed" value={dayAppointments.filter((a) => a.status === "completed").length} />
        <Stat label="No-shows" value={dayAppointments.filter((a) => a.status === "no_show").length} tone="urgent" />
        <Stat label="Cancelled" value={dayAppointments.filter((a) => a.status === "cancelled").length} />
      </div>

      <Panel title="Visits" className="mt-4">
        {dayAppointments.length === 0 ? (
          <Empty>No appointments on this date.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Patient</th>
                  <th>Clinician</th>
                  <th>Reason</th>
                  <th>Status</th>
                  {canEdit ? <th>Actions</th> : null}
                </tr>
              </thead>
              <tbody>
                {dayAppointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td className="readout whitespace-nowrap text-[12px]">
                      {timeLabel(appointment.starts_at, timezone)}
                    </td>
                    <td>
                      <Link href={`/dashboard/patients/${appointment.patient_id}`} className="text-[12.5px] text-ink hover:text-accent-text">
                        {patientName(appointment.patient_id)}
                      </Link>
                    </td>
                    <td className="text-[12px] text-ink-mute">
                      {db.clinicians.find((c) => c.id === appointment.clinician_id)?.name}
                    </td>
                    <td className="text-[12px] text-ink-mute">{appointment.reason}</td>
                    <td className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-ink-mute">
                      {appointment.status.replace("_", " ")}
                    </td>
                    {canEdit ? (
                      <td>
                        <div className="flex flex-wrap gap-1">
                          {appointment.status !== "checked_in" && appointment.status !== "completed" ? (
                            <form action={appointmentAction}>
                              <input type="hidden" name="id" value={appointment.id} />
                              <input type="hidden" name="action" value="check_in" />
                              <button className="border border-ink/20 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-ink-soft hover:border-ink/60">
                                Check in
                              </button>
                            </form>
                          ) : null}
                          {appointment.status !== "no_show" && appointment.status !== "completed" ? (
                            <form action={appointmentAction}>
                              <input type="hidden" name="id" value={appointment.id} />
                              <input type="hidden" name="action" value="no_show" />
                              <button className="border border-ink/20 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-ink-soft hover:border-[#972c18]/50 hover:text-[#972c18]">
                                No-show
                              </button>
                            </form>
                          ) : null}
                          {appointment.status !== "cancelled" && appointment.status !== "completed" ? (
                            <form action={appointmentAction}>
                              <input type="hidden" name="id" value={appointment.id} />
                              <input type="hidden" name="action" value="cancel" />
                              <button className="border border-ink/20 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-ink-soft hover:border-ink/60">
                                Cancel
                              </button>
                            </form>
                          ) : null}
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {!canEdit ? (
        <p className="mt-3 text-[11px] text-ink-mute">
          Billing can see the schedule but cannot change visits. Role rules are enforced in the UI
          and in row-level security.
        </p>
      ) : (
        <p className="mt-3 text-[11px] text-ink-mute">
          Cancelling a visit more than two hours out offers the slot to the waitlist automatically.
          Check the outbox after a run.
        </p>
      )}
    </div>
  );
}
