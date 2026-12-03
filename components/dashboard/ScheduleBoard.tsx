"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { GripVertical, Loader2 } from "lucide-react";
import { moveAppointmentAction } from "@/app/(dashboard)/actions";

export interface BoardAppointment {
  id: string;
  startsAt: string;
  endsAt: string;
  timeLabel: string;
  patientName: string;
  reason: string;
  status: string;
  clinicianId: string;
  color: string;
}

export interface BoardSlot {
  iso: string;
  label: string;
}

export interface BoardClinician {
  id: string;
  name: string;
  color: string;
  slots: BoardSlot[];
}

/**
 * Day board with drag-to-reschedule. Dropping on a free slot runs the same
 * constraint checks as the API (schedule, lunch, double booking) and shows the
 * friendly "that time was just taken" message via the page.
 */
export function ScheduleBoard({
  clinicians,
  appointments,
  times,
  canEdit,
}: {
  clinicians: BoardClinician[];
  appointments: BoardAppointment[];
  times: string[];
  canEdit: boolean;
}) {
  const router = useRouter();
  const [dragging, setDragging] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function drop(slotIso: string) {
    if (!dragging) return;
    const id = dragging;
    setDragging(null);
    setHover(null);
    startTransition(async () => {
      try {
        await moveAppointmentAction(id, slotIso);
        router.refresh();
      } catch {
        setError("That time could not be booked. Pick another slot.");
      }
    });
  }

  return (
    <div>
      {error ? (
        <p role="alert" className="mb-2 border border-[#a3341f]/30 bg-[#fdf5f3] px-2.5 py-1.5 text-[12px] text-[#972c18]">
          {error}
        </p>
      ) : null}
      {pending ? (
        <p className="mb-2 flex items-center gap-1.5 text-[11px] text-ink-mute" aria-live="polite">
          <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" /> Applying the same
          double-booking checks…
        </p>
      ) : null}

      <div className="overflow-x-auto">
        <div
          className="grid min-w-[720px] gap-px bg-ink/10"
          style={{ gridTemplateColumns: `64px repeat(${clinicians.length}, minmax(160px, 1fr))` }}
        >
          <div className="bg-paper p-1.5" />
          {clinicians.map((clinician) => (
            <div key={clinician.id} className="bg-paper p-1.5">
              <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-ink">
                <span className="h-2 w-2 rounded-full" style={{ background: clinician.color }} />
                {clinician.name.replace(/^Dr\. /, "")}
              </span>
              <span className="dash-label">{clinician.slots.length} open</span>
            </div>
          ))}

          {times.map((label) => (
            <div key={label} className="contents">
              <div className="readout bg-paper px-1.5 py-2 text-[10px] text-ink-mute">{label}</div>
              {clinicians.map((clinician) => {
                const slot = clinician.slots.find((s) => s.label === label);
                const appointment = appointments.find(
                  (a) =>
                    a.clinicianId === clinician.id &&
                    a.timeLabel === label &&
                    a.status !== "cancelled",
                );
                return (
                  <div
                    key={`${clinician.id}-${label}`}
                    className="min-h-[42px] bg-paper p-1"
                    onDragOver={(event) => {
                      if (!slot || !canEdit) return;
                      event.preventDefault();
                      setHover(`${clinician.id}-${label}`);
                    }}
                    onDragLeave={() => setHover(null)}
                    onDrop={(event) => {
                      event.preventDefault();
                      if (slot) drop(slot.iso);
                    }}
                  >
                    {appointment ? (
                      <div
                        draggable={canEdit && appointment.status !== "completed" && appointment.status !== "no_show"}
                        onDragStart={() => setDragging(appointment.id)}
                        onDragEnd={() => setDragging(null)}
                        className={`group flex items-start gap-1 border-l-2 bg-bone px-1.5 py-1 ${
                          dragging === appointment.id ? "opacity-50" : ""
                        } ${canEdit ? "cursor-grab active:cursor-grabbing" : ""}`}
                        style={{ borderLeftColor: clinician.color }}
                        title={canEdit ? "Drag to another open slot" : undefined}
                      >
                        {canEdit ? (
                          <GripVertical className="mt-0.5 h-3 w-3 shrink-0 text-ink/25" aria-hidden="true" />
                        ) : null}
                        <span className="min-w-0">
                          <span className="block truncate text-[11px] leading-tight text-ink">
                            {appointment.patientName}
                          </span>
                          <span className="block truncate text-[9.5px] uppercase tracking-[0.04em] text-ink-mute">
                            {appointment.status.replace("_", " ")}
                          </span>
                        </span>
                      </div>
                    ) : slot ? (
                      <div
                        className={`flex h-full min-h-[34px] items-center justify-center border border-dashed text-[9px] uppercase tracking-[0.1em] transition-colors ${
                          hover === `${clinician.id}-${label}`
                            ? "border-accent bg-accent/10 text-accent-text"
                            : "border-ink/10 text-ink/25"
                        }`}
                      >
                        open
                      </div>
                    ) : (
                      <div className="h-full min-h-[34px] bg-panel/30" />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {canEdit ? (
        <p className="mt-2 text-[10.5px] text-ink-mute">
          Drag an appointment onto an open slot to move it. Completed and no-show visits are locked.
        </p>
      ) : null}
    </div>
  );
}
