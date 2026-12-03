import { addDays, atLocalTime, dateKey, parseTime, zonedParts } from "@/lib/agents/clock";
import type { Appointment, Schedule } from "@/lib/db/types";

/**
 * Smart Scheduler rules. Pure functions over schedules and appointments, so the
 * double-booking and lead-time logic is testable without a database.
 */

const LUNCH_START = 12 * 60;
const LUNCH_END = 13 * 60;

export interface Slot {
  startsAt: Date;
  endsAt: Date;
  label: string;
}

export function slotLabel(date: Date, timezone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

/** Every schedulable slot on a date, minus the lunch hour. */
export function slotsForDay(input: {
  schedule: Schedule;
  day: Date;
  timezone: string;
}): Slot[] {
  const { schedule, day, timezone } = input;
  if (schedule.weekday !== zonedParts(day, timezone).weekday) return [];
  const key = dateKey(day, timezone);
  const open = parseTime(schedule.start_time);
  const close = parseTime(schedule.end_time);
  const slots: Slot[] = [];
  for (let minute = open; minute + schedule.slot_minutes <= close; minute += schedule.slot_minutes) {
    if (minute >= LUNCH_START && minute < LUNCH_END) continue;
    const startsAt = atLocalTime(key, minute, timezone);
    slots.push({
      startsAt,
      endsAt: new Date(startsAt.getTime() + schedule.slot_minutes * 60_000),
      label: slotLabel(startsAt, timezone),
    });
  }
  return slots;
}

export function overlaps(
  a: { startsAt: Date; endsAt: Date },
  b: { starts_at: string; ends_at: string },
): boolean {
  return a.startsAt < new Date(b.ends_at) && a.endsAt > new Date(b.starts_at);
}

/**
 * Open slots for one clinician on one day. Requires a 2-hour lead time so the
 * front desk is never surprised by a booking five minutes out.
 */
export function openSlots(input: {
  slots: Slot[];
  appointments: Appointment[];
  clinicianId: string;
  now: Date;
  minLeadMinutes?: number;
}): Slot[] {
  const lead = input.minLeadMinutes ?? 120;
  const blocking = input.appointments.filter(
    (a) =>
      a.clinician_id === input.clinicianId &&
      a.status !== "cancelled" &&
      a.status !== "no_show",
  );
  return input.slots.filter((slot) => {
    if (slot.startsAt.getTime() < input.now.getTime() + lead * 60_000) return false;
    return !blocking.some((a) => overlaps(slot, a));
  });
}

/** Next N open slots across the next `horizonDays` days for each clinician. */
export function nextOpenSlots(input: {
  schedules: Schedule[];
  appointments: Appointment[];
  clinicianIds: string[];
  from: Date;
  timezone: string;
  count: number;
  horizonDays?: number;
  minLeadMinutes?: number;
}): Array<Slot & { clinicianId: string; dayKey: string }> {
  const horizon = input.horizonDays ?? 14;
  const results: Array<Slot & { clinicianId: string; dayKey: string }> = [];
  for (let offset = 0; offset <= horizon && results.length < input.count; offset += 1) {
    const day = addDays(input.from, offset);
    for (const clinicianId of input.clinicianIds) {
      const schedule = input.schedules.find(
        (s) => s.clinician_id === clinicianId && s.weekday === zonedParts(day, input.timezone).weekday,
      );
      if (!schedule) continue;
      const daySlots = slotsForDay({ schedule, day, timezone: input.timezone });
      const open = openSlots({
        slots: daySlots,
        appointments: input.appointments,
        clinicianId,
        now: input.from,
        minLeadMinutes: input.minLeadMinutes,
      });
      for (const slot of open) {
        if (results.length >= input.count) break;
        results.push({ ...slot, clinicianId, dayKey: dateKey(day, input.timezone) });
      }
    }
  }
  return results.sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime()).slice(0, input.count);
}

/**
 * Confirmation is queued at booking. Reminders are queued by the agent when due:
 * 24 hours before and 2 hours before, never in quiet hours.
 */
export function reminderPlan(startsAt: Date): Array<{ kind: "24h" | "2h"; at: Date }> {
  return [
    { kind: "24h", at: new Date(startsAt.getTime() - 24 * 60 * 60_000) },
    { kind: "2h", at: new Date(startsAt.getTime() - 2 * 60 * 60_000) },
  ];
}

export function dueReminders(input: {
  startsAt: Date;
  now: Date;
}): Array<"24h" | "2h"> {
  const windowStart = input.now.getTime();
  const windowEnd = windowStart + 30 * 60_000;
  return reminderPlan(input.startsAt)
    .filter((reminder) => {
      const t = reminder.at.getTime();
      return t <= windowEnd && t > windowStart - 15 * 60_000;
    })
    .map((reminder) => reminder.kind);
}

/** Patients with two or more no-shows in 90 days, booked in the next week. */
export function noShowRisk(input: {
  appointments: Appointment[];
  now: Date;
  days?: number;
}): Array<{ patientId: string; noShows: number; appointmentIds: string[] }> {
  const lookback = new Date(input.now.getTime() - 90 * 86_400_000);
  const upcomingCutoff = new Date(input.now.getTime() + (input.days ?? 7) * 86_400_000);
  const byPatient = new Map<string, { noShows: number; appointmentIds: string[] }>();
  for (const appointment of input.appointments) {
    const starts = new Date(appointment.starts_at);
    if (appointment.status === "no_show" && starts >= lookback && starts <= input.now) {
      const entry = byPatient.get(appointment.patient_id) ?? { noShows: 0, appointmentIds: [] };
      entry.noShows += 1;
      byPatient.set(appointment.patient_id, entry);
    }
  }
  for (const appointment of input.appointments) {
    const starts = new Date(appointment.starts_at);
    const entry = byPatient.get(appointment.patient_id);
    if (
      entry &&
      starts > input.now &&
      starts <= upcomingCutoff &&
      (appointment.status === "scheduled" || appointment.status === "confirmed")
    ) {
      entry.appointmentIds.push(appointment.id);
    }
  }
  return Array.from(byPatient.entries())
    .filter(([, entry]) => entry.noShows >= 2 && entry.appointmentIds.length > 0)
    .map(([patientId, entry]) => ({ patientId, ...entry }));
}

/** Unfilled capacity tomorrow, grouped by clinician. */
export function capacityGaps(input: {
  schedules: Schedule[];
  appointments: Appointment[];
  clinicians: Array<{ id: string; name: string }>;
  tomorrow: Date;
  timezone: string;
  now: Date;
  threshold?: number;
}): Array<{ clinicianId: string; clinicianName: string; open: number; dayKey: string }> {
  const dayKey = dateKey(input.tomorrow, input.timezone);
  const weekday = zonedParts(input.tomorrow, input.timezone).weekday;
  return input.clinicians
    .map((clinician) => {
      const schedule = input.schedules.find(
        (s) => s.clinician_id === clinician.id && s.weekday === weekday,
      );
      if (!schedule) return null;
      const slots = slotsForDay({ schedule, day: input.tomorrow, timezone: input.timezone });
      const open = openSlots({
        slots,
        appointments: input.appointments,
        clinicianId: clinician.id,
        now: input.now,
        minLeadMinutes: 0,
      });
      return {
        clinicianId: clinician.id,
        clinicianName: clinician.name,
        open: open.length,
        dayKey,
      };
    })
    .filter((row): row is NonNullable<typeof row> => Boolean(row && row.open >= (input.threshold ?? 4)));
}

export function minutesUntil(startsAt: Date, now: Date): number {
  return Math.round((startsAt.getTime() - now.getTime()) / 60_000);
}
