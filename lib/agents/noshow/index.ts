import { formatClock, dateKey, zonedParts } from "@/lib/agents/clock";
import { getDb } from "@/lib/db/mock-store";
import { activeConsent, template as findTemplate } from "@/lib/db/repo";
import { renderTemplate } from "@/lib/messaging/guard";
import { sendMessage } from "@/lib/messaging";
import { writeAudit } from "@/lib/audit";
import type { Agent, AgentContext, ActionInput, Finding, FindingInput } from "../types";
import type { Approval } from "@/lib/db/types";
import { openSlots, slotsForDay } from "../scheduler/rules";
import { updateAppointmentStatus } from "../scheduler/service";
import {
  dueForNoShow,
  formatSlotList,
  lateCheckIns,
  offerExpired,
  recentNoShows,
  waitlistCandidates,
} from "./rules";
import { offerSlotToNext, releaseWaitlistOffer, threeOpenSlots } from "./waitlist";

/**
 * No-Show Recovery. Tracks attendance, offers the opened slot to the waitlist,
 * and drafts a reschedule message — never a scolding one.
 */

function approved(key: string): boolean {
  return Boolean(getDb().message_templates.find((t) => t.key === key)?.approved_at);
}

const noshow: Agent = {
  key: "noshow",
  name: "No-Show Recovery",
  defaultSchedule: "*/15 * * * *",

  async detect(ctx: AgentContext): Promise<FindingInput[]> {
    const db = getDb();
    const findings: FindingInput[] = [];

    for (const appointment of lateCheckIns(db.appointments, ctx.now)) {
      const patient = db.patients.find((p) => p.id === appointment.patient_id);
      if (!patient) continue;
      findings.push({
        entityType: "appointment",
        entityId: appointment.id,
        patientId: patient.id,
        kind: "late_check_in",
        severity: "warn",
        summary: `${patient.first_name} ${patient.last_name} is 15+ minutes late and not checked in.`,
        details: {
          starts_at: appointment.starts_at,
          clinician: db.clinicians.find((c) => c.id === appointment.clinician_id)?.name ?? "",
        },
        dedupeKey: `noshow:late:${appointment.id}`,
      });
    }

    for (const appointment of dueForNoShow(db.appointments, ctx.now)) {
      const patient = db.patients.find((p) => p.id === appointment.patient_id);
      if (!patient) continue;
      findings.push({
        entityType: "appointment",
        entityId: appointment.id,
        patientId: patient.id,
        kind: "mark_no_show",
        severity: "info",
        summary: `${patient.first_name} ${patient.last_name} did not check in for the ${formatClock(new Date(appointment.starts_at), ctx.timezone)} visit.`,
        details: { starts_at: appointment.starts_at },
        dedupeKey: `noshow:mark:${appointment.id}`,
      });
    }

    for (const appointment of recentNoShows(db.appointments, ctx.now)) {
      const patient = db.patients.find((p) => p.id === appointment.patient_id);
      if (!patient) continue;
      findings.push({
        entityType: "appointment",
        entityId: appointment.id,
        patientId: patient.id,
        kind: "reschedule_no_show",
        severity: "info",
        summary: `${patient.first_name} ${patient.last_name} missed a visit today. Offer a new time.`,
        details: {
          starts_at: appointment.starts_at,
          clinician_id: appointment.clinician_id,
        },
        dedupeKey: `noshow:reschedule:${appointment.id}`,
      });
    }

    // Opened slots: cancellations in the next week with an eligible waiter.
    for (const appointment of db.appointments) {
      if (appointment.status !== "cancelled") continue;
      const starts = new Date(appointment.starts_at);
      if (starts.getTime() < ctx.now.getTime() + 2 * 3_600_000) continue;
      if (dateKey(starts, ctx.timezone) > dateKey(new Date(ctx.now.getTime() + 7 * 86_400_000), ctx.timezone)) continue;
      const candidates = waitlistCandidates({
        entries: db.waitlist_entries,
        startsAt: starts,
        clinicianId: appointment.clinician_id,
        now: ctx.now,
      });
      if (candidates.length === 0) continue;
      findings.push({
        entityType: "appointment",
        entityId: appointment.id,
        patientId: candidates[0].patient_id,
        kind: "slot_opened",
        severity: "info",
        summary: `A ${formatClock(starts, ctx.timezone)} slot opened and ${candidates.length} patient${candidates.length === 1 ? "" : "s"} are waiting.`,
        details: { starts_at: appointment.starts_at, waiting: candidates.length },
        dedupeKey: `noshow:slot:${appointment.id}`,
      });
    }

    // Holds that timed out and must pass to the next patient.
    for (const entry of db.waitlist_entries.filter((w) => offerExpired(w, ctx.now))) {
      findings.push({
        entityType: "waitlist_entry",
        entityId: entry.id,
        patientId: entry.patient_id,
        kind: "waitlist_offer_expired",
        severity: "info",
        summary: "A waitlist hold expired without a reply. Pass the slot to the next patient.",
        details: { appointment_id: entry.offered_appointment_id },
        dedupeKey: `noshow:expired:${entry.id}:${entry.offer_expires_at ?? ""}`,
      });
    }

    return findings;
  },

  async propose(ctx: AgentContext, finding: Finding): Promise<ActionInput[]> {
    const db = getDb();
    const appointment = db.appointments.find((a) => a.id === finding.entityId);
    const patient = db.patients.find((p) => p.id === finding.patientId);

    if (finding.kind === "late_check_in" && appointment && patient) {
      return [
        {
          actionType: "staff_call",
          payload: { appointmentId: appointment.id },
          preview: "Front-desk task: call the patient, then check in or mark no-show.",
          task: {
            title: `Call late patient — ${patient.first_name} ${patient.last_name}`,
            detail: `${formatClock(new Date(appointment.starts_at), ctx.timezone)} visit, not checked in 15 minutes past start. Call once, then mark the visit. Never mark a no-show without a call attempt.`,
            assignedRole: "front_desk",
            priority: "high",
            dueAt: new Date(ctx.now.getTime() + 10 * 60_000),
          },
        },
      ];
    }

    if (finding.kind === "mark_no_show" && appointment) {
      return [
        {
          actionType: "staff_call",
          payload: { appointmentId: appointment.id, markNoShow: true },
          preview: "Mark the visit no-show (audited, reversible). No message to the patient yet.",
          auto: true,
        },
      ];
    }

    if (finding.kind === "reschedule_no_show" && appointment && patient) {
      const slots = threeOpenSlots(appointment.clinician_id, ctx.now);
      const template = findTemplate("reschedule_offer", patient.preferred_language);
      const body = renderTemplate(template?.body ?? "", {
        slots: formatSlotList(slots),
      });
      const auto = Boolean(template?.approved_at) && Boolean(activeConsent(patient.id, "sms"));
      return [
        {
          actionType: "send_message",
          payload: {
            patientId: patient.id,
            channel: "sms",
            templateKey: template?.key ?? "reschedule_offer",
            body,
            appointmentId: appointment.id,
          },
          preview: `SMS to ${patient.phone}: ${body}`,
          auto,
        },
        {
          actionType: "staff_call",
          payload: { patientId: patient.id },
          preview: "Front-desk task: call if there is no reply by tomorrow.",
          task: {
            title: `Follow up after a missed visit — ${patient.first_name} ${patient.last_name}`,
            detail: "If the patient has not replied to the reschedule text by tomorrow, call. Offer help with transport or reminders.",
            assignedRole: "front_desk",
            priority: "normal",
            dueAt: new Date(ctx.now.getTime() + 24 * 60 * 60_000),
          },
        },
      ];
    }

    if (finding.kind === "slot_opened" && appointment && patient) {
      const template = findTemplate("waitlist_offer", patient.preferred_language);
      const body = renderTemplate(template?.body ?? "", {
        clinician: db.clinicians.find((c) => c.id === appointment.clinician_id)?.name ?? "your clinician",
        date: new Date(appointment.starts_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          timeZone: ctx.timezone,
        }),
        time: formatClock(new Date(appointment.starts_at), ctx.timezone),
      });
      const auto = Boolean(template?.approved_at) && Boolean(activeConsent(patient.id, "sms"));
      return [
        {
          actionType: "offer_slot",
          payload: {
            appointmentId: appointment.id,
            patientId: patient.id,
            channel: "sms",
            templateKey: template?.key ?? "waitlist_offer",
            body,
            holdMinutes: 30,
          },
          preview: `Hold the slot and text ${patient.first_name} ${patient.last_name}: ${body}`,
          auto,
        },
      ];
    }

    if (finding.kind === "waitlist_offer_expired") {
      return [
        {
          actionType: "offer_slot",
          payload: { waitlistEntryId: finding.entityId, release: true },
          preview: "Release the expired hold and offer the same time to the next patient.",
          auto: true,
        },
      ];
    }

    return [];
  },

  async execute(ctx: AgentContext, approval: Approval): Promise<void> {
    const payload = approval.payload as {
      appointmentId?: string;
      waitlistEntryId?: string;
      patientId?: string;
      channel?: "sms";
      templateKey?: string;
      body?: string;
      release?: boolean;
      markNoShow?: boolean;
    };

    if (payload.markNoShow && payload.appointmentId) {
      updateAppointmentStatus(payload.appointmentId, "no_show", {
        type: "agent",
        id: "noshow",
        now: ctx.now,
      });
      return;
    }

    if (payload.release && payload.waitlistEntryId) {
      releaseWaitlistOffer(payload.waitlistEntryId, ctx.now);
      return;
    }

    if (approval.action_type === "offer_slot" && payload.appointmentId) {
      const original = getDb().appointments.find((a) => a.id === payload.appointmentId);
      if (!original) return;
      if (original.status !== "cancelled") {
        // Slot was rebooked — do not offer it.
        return;
      }
      const result = offerSlotToNext({ appointment: original, now: ctx.now });
      if (!result || !payload.patientId || !payload.channel) return;
      if (result.offered.patient_id !== payload.patientId) return;
      const offered = getDb().patients.find((p) => p.id === payload.patientId);
      if (!offered) return;
      await sendMessage({
        patientId: offered.id,
        channel: payload.channel,
        body: payload.body ?? "",
        templateKey: payload.templateKey ?? "waitlist_offer",
        approvedTemplate: approved(payload.templateKey ?? "waitlist_offer"),
        approvalId: approval.id,
        agentRunId: ctx.runId,
        at: ctx.now,
      });
      return;
    }

    if (approval.action_type === "send_message" && payload.patientId && payload.channel) {
      const appointment = payload.appointmentId
        ? getDb().appointments.find((a) => a.id === payload.appointmentId)
        : undefined;
      if (appointment && appointment.status === "cancelled") return;
      const duplicate = getDb().messages.some(
        (m) =>
          m.patient_id === payload.patientId &&
          m.template_key === payload.templateKey &&
          m.created_at.slice(0, 10) === ctx.now.toISOString().slice(0, 10) &&
          m.status !== "blocked",
      );
      if (duplicate) return;
      await sendMessage({
        patientId: payload.patientId,
        channel: payload.channel,
        body: payload.body ?? "",
        templateKey: payload.templateKey ?? "reschedule_offer",
        approvedTemplate: approved(payload.templateKey ?? "reschedule_offer"),
        approvalId: approval.id,
        agentRunId: ctx.runId,
        at: ctx.now,
      });
    }
  },
};

export default noshow;

/** Open-slot helper shared with the appointments page. */
export function dayOpenSlots(clinicianId: string, day: Date, timezone: string) {
  const db = getDb();
  const schedule = db.schedules.find(
    (s) => s.clinician_id === clinicianId && s.weekday === zonedParts(day, timezone).weekday,
  );
  if (!schedule) return [];
  return openSlots({
    slots: slotsForDay({ schedule, day, timezone }),
    appointments: db.appointments,
    clinicianId,
    now: ctxNow(),
  });
}

function ctxNow(): Date {
  const db = getDb();
  return new Date(Date.now() + (db.demo_state[0]?.offset_ms ?? 0));
}

/** Queue a waitlist offer for a cancellation, called from the appointments page. */
export function offerCancelledAppointment(appointmentId: string): void {
  const db = getDb();
  const appointment = db.appointments.find((a) => a.id === appointmentId);
  if (!appointment) return;
  const result = offerSlotToNext({ appointment });
  writeAudit({
    actorType: "system",
    actorId: "noshow",
    action: "waitlist.offer_started",
    entityType: "appointment",
    entityId: appointmentId,
    after: { offered: Boolean(result) },
  });
}
