import { WEEKDAY_LABELS, weekdayHour } from "@/lib/agents/clock";
import type { Appointment, WaitlistEntry } from "@/lib/db/types";

/**
 * No-Show Recovery rules. Pure and time-zone aware: a visit at 9:00 in Austin is
 * late at 9:15 Austin time, no matter where the server runs.
 */

export const LATE_CHECK_IN_MINUTES = 15;

export function minutesPastStart(appointment: Appointment, now: Date): number {
  return Math.round((now.getTime() - new Date(appointment.starts_at).getTime()) / 60_000);
}

/** Appointments that are 15+ minutes past start and not checked in yet. */
export function lateCheckIns(appointments: Appointment[], now: Date): Appointment[] {
  return appointments.filter((appointment) => {
    if (appointment.status !== "scheduled" && appointment.status !== "confirmed") return false;
    const past = minutesPastStart(appointment, now);
    return past >= LATE_CHECK_IN_MINUTES && new Date(appointment.ends_at).getTime() > now.getTime();
  });
}

/** Appointments whose slot has fully passed without a check-in. */
export function dueForNoShow(appointments: Appointment[], now: Date): Appointment[] {
  return appointments.filter((appointment) => {
    if (appointment.status !== "scheduled" && appointment.status !== "confirmed") return false;
    return new Date(appointment.ends_at).getTime() <= now.getTime();
  });
}

/** No-shows that ended in the last 24 hours and have no reschedule yet. */
export function recentNoShows(appointments: Appointment[], now: Date, hours = 24): Appointment[] {
  const cutoff = now.getTime() - hours * 3_600_000;
  return appointments.filter(
    (appointment) =>
      appointment.status === "no_show" &&
      new Date(appointment.starts_at).getTime() >= cutoff &&
      new Date(appointment.starts_at).getTime() <= now.getTime(),
  );
}

export interface NoShowPatterns {
  overallRate: number;
  byWeekday: Array<{ label: string; rate: number; missed: number; total: number }>;
  byHour: Array<{ hour: number; rate: number; missed: number; total: number }>;
  byClinician: Array<{ clinicianId: string; rate: number; missed: number; total: number }>;
  byType: Array<{ type: string; rate: number; missed: number; total: number }>;
  repeatPatients: Array<{ patientId: string; missed: number }>;
  totalVisits: number;
  totalMissed: number;
}

function rate(missed: number, total: number): number {
  return total === 0 ? 0 : Math.round((missed / total) * 1000) / 10;
}

/** Weekly pattern report: weekday, hour, clinician, visit type, repeat patients. */
export function noShowPatterns(input: {
  appointments: Appointment[];
  now: Date;
  timezone: string;
  days?: number;
}): NoShowPatterns {
  const cutoff = input.now.getTime() - (input.days ?? 90) * 86_400_000;
  const rows = input.appointments.filter((appointment) => {
    const starts = new Date(appointment.starts_at).getTime();
    if (starts < cutoff || starts > input.now.getTime()) return false;
    return appointment.status === "no_show" || appointment.status === "completed";
  });

  const weekday = new Map<number, { missed: number; total: number }>();
  const hour = new Map<number, { missed: number; total: number }>();
  const clinician = new Map<string, { missed: number; total: number }>();
  const type = new Map<string, { missed: number; total: number }>();
  const patients = new Map<string, number>();

  for (const appointment of rows) {
    const { weekday: wd, hour: hr } = weekdayHour(new Date(appointment.starts_at), input.timezone);
    const missed = appointment.status === "no_show";
    const bump = (map: Map<number | string, { missed: number; total: number }>, key: number | string) => {
      const entry = map.get(key) ?? { missed: 0, total: 0 };
      entry.missed += missed ? 1 : 0;
      entry.total += 1;
      map.set(key, entry);
    };
    bump(weekday, wd);
    bump(hour, hr);
    bump(clinician, appointment.clinician_id);
    bump(type, appointment.type);
    if (missed) patients.set(appointment.patient_id, (patients.get(appointment.patient_id) ?? 0) + 1);
  }

  const totalMissed = rows.filter((a) => a.status === "no_show").length;
  return {
    overallRate: rate(totalMissed, rows.length),
    totalVisits: rows.length,
    totalMissed,
    byWeekday: Array.from(weekday.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([wd, value]) => ({ label: WEEKDAY_LABELS[wd], rate: rate(value.missed, value.total), ...value })),
    byHour: Array.from(hour.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([hr, value]) => ({ hour: hr, rate: rate(value.missed, value.total), ...value })),
    byClinician: Array.from(clinician.entries()).map(([clinicianId, value]) => ({
      clinicianId,
      rate: rate(value.missed, value.total),
      ...value,
    })),
    byType: Array.from(type.entries()).map(([typeLabel, value]) => ({
      type: typeLabel,
      rate: rate(value.missed, value.total),
      ...value,
    })),
    repeatPatients: Array.from(patients.entries())
      .filter(([, missed]) => missed >= 2)
      .map(([patientId, missed]) => ({ patientId, missed }))
      .sort((a, b) => b.missed - a.missed),
  };
}

/**
 * Waitlist order for an opened slot: matching window, matching clinician (or any),
 * oldest request first. Only "waiting" entries are eligible.
 */
export function waitlistCandidates(input: {
  entries: WaitlistEntry[];
  startsAt: Date;
  clinicianId: string;
  now: Date;
}): WaitlistEntry[] {
  const slot = input.startsAt.getTime();
  if (slot < input.now.getTime() + 2 * 3_600_000) return [];
  return input.entries
    .filter((entry) => {
      if (entry.status !== "waiting") return false;
      if (entry.clinician_id && entry.clinician_id !== input.clinicianId) return false;
      return new Date(entry.earliest).getTime() <= slot && slot <= new Date(entry.latest).getTime();
    })
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
}

export function offerExpired(entry: WaitlistEntry, now: Date): boolean {
  return (
    entry.status === "offered" &&
    Boolean(entry.offer_expires_at) &&
    new Date(entry.offer_expires_at!).getTime() <= now.getTime()
  );
}

export function formatSlotList(slots: Array<{ label: string; dayKey: string }>): string {
  return slots.map((slot, index) => `${index + 1}) ${slot.label} ${slot.dayKey.slice(5)}`).join(", ");
}
