import { clinicNow, getDb, mutateDb, rowBase } from "@/lib/db/mock-store";
import { clinic } from "@/lib/db/repo";
import { writeAudit } from "@/lib/audit";
import type { Appointment, AppointmentStatus, Patient } from "@/lib/db/types";
import { zonedParts } from "@/lib/agents/clock";
import { nextOpenSlots, openSlots, slotsForDay } from "./rules";

/**
 * Booking operations against the clinic database.
 *
 * The database exclusion constraint (no_double_booking) is the final guard; this
 * function checks first so the UI can show "that time was just taken" with the
 * next three slots instead of a raw 409.
 */

export interface BookingInput {
  patientId: string;
  clinicianId: string;
  startsAt: string;
  type: string;
  reason: string;
  source: "web" | "phone" | "agent";
  now?: Date;
  actorId?: string;
}

export type BookingResult =
  | { ok: true; appointment: Appointment }
  | { ok: false; error: string; nextSlots?: Array<{ startsAt: string; label: string; clinicianId: string }> };

export function bookAppointment(input: BookingInput): BookingResult {
  const db = getDb();
  const now = input.now ?? clinicNow();
  const timezone = clinic().timezone;
  const startsAt = new Date(input.startsAt);

  const schedule = db.schedules.find(
    (s) =>
      s.clinician_id === input.clinicianId &&
      s.weekday === zonedParts(startsAt, timezone).weekday,
  );
  if (!schedule) return { ok: false, error: "That clinician does not work on this day." };

  const slots = slotsForDay({ schedule, day: startsAt, timezone });
  const slot = slots.find((s) => s.startsAt.getTime() === startsAt.getTime());
  if (!slot) return { ok: false, error: "That time is not a standard appointment slot." };

  const open = openSlots({
    slots,
    appointments: db.appointments,
    clinicianId: input.clinicianId,
    now,
    minLeadMinutes: 0,
  });
  const isOpen = open.some((s) => s.startsAt.getTime() === startsAt.getTime());
  if (!isOpen) {
    const alternatives = nextOpenSlots({
      schedules: db.schedules,
      appointments: db.appointments,
      clinicianIds: [input.clinicianId],
      from: new Date(Math.max(now.getTime(), Date.now())),
      timezone,
      count: 3,
    }).map((s) => ({
      startsAt: s.startsAt.toISOString(),
      label: s.label,
      clinicianId: s.clinicianId,
    }));
    return { ok: false, error: "That time was just taken.", nextSlots: alternatives };
  }

  const appointment: Appointment = {
    ...rowBase(db.clinics[0].id),
    patient_id: input.patientId,
    clinician_id: input.clinicianId,
    starts_at: slot.startsAt.toISOString(),
    ends_at: slot.endsAt.toISOString(),
    type: input.type,
    reason: input.reason,
    status: "scheduled",
    source: input.source,
    reference: `NF-${Math.floor(100000 + Math.random() * 899999)}`,
  };
  mutateDb((state) => {
    state.appointments.push(appointment);
  });

  writeAudit({
    actorType: input.actorId ? "user" : "system",
    actorId: input.actorId ?? "scheduler",
    action: "appointment.created",
    entityType: "appointment",
    entityId: appointment.id,
    after: { starts_at: appointment.starts_at, clinician_id: appointment.clinician_id },
    at: now.toISOString(),
  });

  return { ok: true, appointment };
}

export function updateAppointmentStatus(
  appointmentId: string,
  status: AppointmentStatus,
  actor: { type: "user" | "agent" | "system"; id: string; now?: Date },
): Appointment | null {
  const now = actor.now ?? clinicNow();
  const updated = mutateDb((db) => {
    const row = db.appointments.find((a) => a.id === appointmentId);
    if (!row) return null;
    const before = row.status;
    row.status = status;
    row.updated_at = now.toISOString();
    return { row, before };
  });
  if (!updated) return null;
  writeAudit({
    actorType: actor.type,
    actorId: actor.id,
    action: "appointment.status_changed",
    entityType: "appointment",
    entityId: appointmentId,
    before: { status: updated.before },
    after: { status },
    at: now.toISOString(),
  });
  return updated.row;
}

export function rescheduleAppointment(input: {
  appointmentId: string;
  startsAt: string;
  actorId: string;
  now?: Date;
}): BookingResult {
  const db = getDb();
  const now = input.now ?? clinicNow();
  const existing = db.appointments.find((a) => a.id === input.appointmentId);
  if (!existing) return { ok: false, error: "Appointment not found." };
  const timezone = clinic().timezone;
  const startsAt = new Date(input.startsAt);
  const schedule = db.schedules.find(
    (s) => s.clinician_id === existing.clinician_id && s.weekday === zonedParts(startsAt, timezone).weekday,
  );
  if (!schedule) return { ok: false, error: "That clinician does not work on this day." };

  const slots = slotsForDay({ schedule, day: startsAt, timezone });
  const slot = slots.find((s) => s.startsAt.getTime() === startsAt.getTime());
  if (!slot) return { ok: false, error: "That time is not a standard slot." };

  const others = db.appointments.filter((a) => a.id !== existing.id);
  const open = openSlots({
    slots,
    appointments: others,
    clinicianId: existing.clinician_id,
    now,
    minLeadMinutes: 0,
  });
  if (!open.some((s) => s.startsAt.getTime() === startsAt.getTime())) {
    return { ok: false, error: "That time was just taken." };
  }

  const before = { starts_at: existing.starts_at, ends_at: existing.ends_at };
  const updated = mutateDb((state) => {
    const row = state.appointments.find((a) => a.id === existing.id);
    if (!row) return null;
    row.starts_at = slot.startsAt.toISOString();
    row.ends_at = slot.endsAt.toISOString();
    row.updated_at = now.toISOString();
    return row;
  });
  if (!updated) return { ok: false, error: "Appointment not found." };
  writeAudit({
    actorType: "user",
    actorId: input.actorId,
    action: "appointment.rescheduled",
    entityType: "appointment",
    entityId: updated.id,
    before,
    after: { starts_at: updated.starts_at, ends_at: updated.ends_at },
    at: now.toISOString(),
  });
  return { ok: true, appointment: updated };
}

export function findOrCreatePatient(input: {
  firstName: string;
  lastName: string;
  dob: string;
  phone: string;
  email: string;
  insuranceCarrier?: string;
  memberId?: string;
  language?: "en" | "es";
}): Patient {
  const db = getDb();
  const match = db.patients.find(
    (p) =>
      p.first_name.toLowerCase() === input.firstName.toLowerCase() &&
      p.last_name.toLowerCase() === input.lastName.toLowerCase() &&
      p.dob === input.dob,
  );
  if (match) return match;
  const patient: Patient = {
    ...rowBase(db.clinics[0].id),
    first_name: input.firstName,
    last_name: input.lastName,
    dob: input.dob,
    phone: input.phone,
    email: input.email,
    preferred_language: input.language ?? "en",
    insurance_carrier: input.insuranceCarrier ?? "",
    member_id_last4: input.memberId ? input.memberId.slice(-4) : "",
    is_demo: true,
  };
  mutateDb((state) => {
    state.patients.push(patient);
  });
  return patient;
}
