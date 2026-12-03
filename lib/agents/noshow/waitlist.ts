import { clinicNow, getDb, mutateDb, rowBase } from "@/lib/db/mock-store";
import { clinic } from "@/lib/db/repo";
import { writeAudit } from "@/lib/audit";
import type { Appointment, WaitlistEntry } from "@/lib/db/types";
import { openSlots, slotsForDay } from "../scheduler/rules";
import { zonedParts } from "@/lib/agents/clock";
import { waitlistCandidates } from "./rules";

/**
 * Waitlist holding.
 *
 * When a slot opens (a cancellation or a no-show more than two hours out), the
 * first matching patient is offered it. The slot is held by creating a provisional
 * appointment plus a 30-minute expiry. "YES" confirms it; an expired hold is
 * cancelled and the next patient is offered the same time.
 */

export const HOLD_MINUTES = 30;

export function offerSlotToNext(input: {
  appointment: Appointment;
  now?: Date;
}): { offered: WaitlistEntry; appointment: Appointment } | null {
  const now = input.now ?? clinicNow();
  const db = getDb();
  const candidates = waitlistCandidates({
    entries: db.waitlist_entries,
    startsAt: new Date(input.appointment.starts_at),
    clinicianId: input.appointment.clinician_id,
    now,
  });
  const next = candidates[0];
  if (!next) return null;

  const held: Appointment = {
    ...rowBase(db.clinics[0].id),
    patient_id: next.patient_id,
    clinician_id: input.appointment.clinician_id,
    starts_at: input.appointment.starts_at,
    ends_at: input.appointment.ends_at,
    type: input.appointment.type,
    reason: "Waitlist offer",
    status: "scheduled",
    source: "agent",
    reference: `NF-W${Math.floor(1000 + Math.random() * 8999)}`,
  };

  mutateDb((state) => {
    const entry = state.waitlist_entries.find((w) => w.id === next.id);
    if (!entry) return;
    entry.status = "offered";
    entry.offered_appointment_id = held.id;
    entry.offer_expires_at = new Date(now.getTime() + HOLD_MINUTES * 60_000).toISOString();
    entry.updated_at = now.toISOString();
    state.appointments.push(held);
  });

  writeAudit({
    actorType: "agent",
    actorId: "noshow",
    action: "waitlist.slot_offered",
    entityType: "waitlist_entry",
    entityId: next.id,
    after: { appointment_id: held.id, expires_in_minutes: HOLD_MINUTES },
    at: now.toISOString(),
  });

  return { offered: next, appointment: held };
}

export function acceptWaitlistOffer(
  patientId: string,
  now = clinicNow(),
): { kind: "waitlist_booked"; appointmentId: string } | { kind: "waitlist_expired" } | { kind: "none" } {
  const db = getDb();
  const entry = db.waitlist_entries.find(
    (w) => w.patient_id === patientId && w.status === "offered",
  );
  if (!entry || !entry.offered_appointment_id) return { kind: "none" };
  const held = db.appointments.find((a) => a.id === entry.offered_appointment_id);
  if (!held) return { kind: "none" };
  if (entry.offer_expires_at && new Date(entry.offer_expires_at).getTime() <= now.getTime()) {
    releaseWaitlistOffer(entry.id, now);
    return { kind: "waitlist_expired" };
  }

  mutateDb((state) => {
    const row = state.waitlist_entries.find((w) => w.id === entry.id);
    if (row) {
      row.status = "booked";
      row.updated_at = now.toISOString();
    }
    const appointment = state.appointments.find((a) => a.id === held.id);
    if (appointment) {
      appointment.status = "confirmed";
      appointment.updated_at = now.toISOString();
    }
    const followUp = state.follow_ups.find(
      (f) => f.patient_id === patientId && f.status === "open" && f.linked_appointment_id === null,
    );
    if (followUp) {
      followUp.linked_appointment_id = held.id;
      followUp.status = "scheduled";
    }
  });

  writeAudit({
    actorType: "system",
    actorId: "inbound-yes",
    action: "waitlist.offer_accepted",
    entityType: "waitlist_entry",
    entityId: entry.id,
    after: { appointment_id: held.id },
    at: now.toISOString(),
  });

  return { kind: "waitlist_booked", appointmentId: held.id };
}

/** Cancel the held slot and offer it to the next matching patient. */
export function releaseWaitlistOffer(entryId: string, now = clinicNow()): void {
  const db = getDb();
  const entry = db.waitlist_entries.find((w) => w.id === entryId);
  if (!entry || entry.status !== "offered") return;
  const held = db.appointments.find((a) => a.id === entry.offered_appointment_id);

  mutateDb((state) => {
    const row = state.waitlist_entries.find((w) => w.id === entryId);
    if (row) {
      row.status = "expired";
      row.updated_at = now.toISOString();
    }
    if (held) {
      const appointment = state.appointments.find((a) => a.id === held.id);
      if (appointment) {
        appointment.status = "cancelled";
        appointment.updated_at = now.toISOString();
      }
    }
  });

  writeAudit({
    actorType: "agent",
    actorId: "noshow",
    action: "waitlist.offer_expired",
    entityType: "waitlist_entry",
    entityId: entryId,
    after: { appointment_id: entry.offered_appointment_id },
    at: now.toISOString(),
  });

  if (held) offerSlotToNext({ appointment: held, now });
}

/** Open slots (used to offer reschedule times in a message). */
export function threeOpenSlots(clinicianId: string, now = clinicNow()) {
  const db = getDb();
  const timezone = clinic().timezone;
  const results: Array<{ startsAt: Date; label: string; dayKey: string }> = [];
  for (let offset = 1; offset <= 10 && results.length < 3; offset += 1) {
    const day = new Date(now.getTime() + offset * 86_400_000);
    const schedule = db.schedules.find(
      (s) =>
        s.clinician_id === clinicianId &&
        s.weekday === zonedParts(day, timezone).weekday,
    );
    if (!schedule) continue;
    const slots = slotsForDay({ schedule, day, timezone });
    const open = openSlots({
      slots,
      appointments: db.appointments,
      clinicianId,
      now,
      minLeadMinutes: 120,
    });
    for (const slot of open.slice(0, 3 - results.length)) {
      results.push({ ...slot, label: slot.label, dayKey: day.toISOString().slice(0, 10) });
    }
  }
  return results;
}
