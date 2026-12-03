import { addDays, formatClock, dateKey } from "@/lib/agents/clock";
import { clinicNow, getDb } from "@/lib/db/mock-store";
import { activeConsent } from "@/lib/db/repo";
import { renderTemplate } from "@/lib/messaging/guard";
import { sendMessage } from "@/lib/messaging";
import { writeAudit } from "@/lib/audit";
import type { Agent, AgentContext, ActionInput, Finding, FindingInput } from "../types";
import type { Approval } from "@/lib/db/types";
import { capacityGaps, noShowRisk } from "./rules";
import { updateAppointmentStatus } from "./service";

/**
 * Smart Scheduler. Owns confirmations, reminders and the waitlist capacity view.
 * It never decides who needs care — only which administrative message is due.
 */

function templateApproved(key: string): boolean {
  const row = getDb().message_templates.find((t) => t.key === key);
  return Boolean(row?.approved_at);
}

const scheduler: Agent = {
  key: "scheduler",
  name: "Smart Scheduler",
  defaultSchedule: "0 */2 * * *",

  async detect(ctx: AgentContext) {
    const findings: FindingInput[] = [];
    const db = getDb();
    const consentIds = new Set(
      db.consents.filter((c) => c.type === "sms" && !c.revoked_at).map((c) => c.patient_id),
    );

    // Visits tomorrow that were never confirmed.
    const tomorrowStart = addDays(new Date(ctx.now.toISOString()), 1);
    const tomorrowKey = dateKey(tomorrowStart, ctx.timezone);
    for (const appointment of db.appointments) {
      if (appointment.status !== "scheduled") continue;
      const starts = new Date(appointment.starts_at);
      if (dateKey(starts, ctx.timezone) !== tomorrowKey) continue;
      if (!consentIds.has(appointment.patient_id)) continue;
      const patient = db.patients.find((p) => p.id === appointment.patient_id);
      if (!patient) continue;
      findings.push({
        entityType: "appointment",
        entityId: appointment.id,
        patientId: patient.id,
        kind: "unconfirmed_appointment",
        severity: "warn",
        summary: `${patient.first_name} ${patient.last_name} has not confirmed tomorrow's ${formatClock(starts, ctx.timezone)} visit.`,
        details: {
          starts_at: appointment.starts_at,
          clinician: db.clinicians.find((c) => c.id === appointment.clinician_id)?.name ?? "",
          template: "appointment_reminder_24h",
        },
        dedupeKey: `scheduler:confirm:${appointment.id}`,
      });
    }

    // Tomorrow's unfilled capacity against the waitlist.
    const gaps = capacityGaps({
      schedules: db.schedules,
      appointments: db.appointments,
      clinicians: db.clinicians.map((c) => ({ id: c.id, name: c.name })),
      tomorrow: tomorrowStart,
      timezone: ctx.timezone,
      now: ctx.now,
      threshold: 5,
    });
    const waiting = db.waitlist_entries.filter((w) => w.status === "waiting");
    if (waiting.length > 0) {
      for (const gap of gaps.slice(0, 3)) {
        findings.push({
          entityType: "clinician",
          entityId: gap.clinicianId,
          patientId: null,
          kind: "open_capacity",
          severity: "info",
          summary: `${gap.open} open slots with ${gap.clinicianName} tomorrow and ${waiting.length} patients waiting.`,
          details: { day: gap.dayKey, open: gap.open, waiting: waiting.length },
          dedupeKey: `scheduler:capacity:${gap.clinicianId}:${gap.dayKey}`,
        });
      }
    }

    // Patients who missed two or more visits in 90 days and are booked again.
    for (const risk of noShowRisk({ appointments: db.appointments, now: ctx.now })) {
      const patient = db.patients.find((p) => p.id === risk.patientId);
      if (!patient) continue;
      findings.push({
        entityType: "patient",
        entityId: patient.id,
        patientId: patient.id,
        kind: "repeat_no_show_risk",
        severity: "info",
        summary: `${patient.first_name} ${patient.last_name} missed ${risk.noShows} visits in 90 days and is booked again soon.`,
        details: { no_shows: risk.noShows, appointment_ids: risk.appointmentIds },
        dedupeKey: `scheduler:risk:${patient.id}:${risk.appointmentIds[0]}`,
      });
    }

    return findings;
  },

  async propose(ctx: AgentContext, finding: Finding): Promise<ActionInput[]> {
    const db = getDb();

    if (finding.kind === "unconfirmed_appointment") {
      const appointment = db.appointments.find((a) => a.id === finding.entityId);
      const patient = db.patients.find((p) => p.id === finding.patientId);
      if (!appointment || !patient) return [];
      const clinician = db.clinicians.find((c) => c.id === appointment.clinician_id);
      const template = db.message_templates.find((t) => t.key === "appointment_reminder_24h");
      if (!template) return [];
      const body = renderTemplate(template.body, {
        clinician: clinician?.name ?? "your clinician",
        time: formatClock(new Date(appointment.starts_at), ctx.timezone),
        date: new Date(appointment.starts_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          timeZone: ctx.timezone,
        }),
      });
      const auto = Boolean(template.approved_at) && Boolean(activeConsent(patient.id, "sms"));
      return [
        {
          actionType: "send_message",
          payload: {
            patientId: patient.id,
            channel: "sms",
            templateKey: template.key,
            body,
            appointmentId: appointment.id,
          },
          preview: `SMS to ${patient.phone}: ${body}`,
          auto,
        },
      ];
    }

    if (finding.kind === "open_capacity") {
      return [
        {
          actionType: "staff_call",
          payload: { clinicianId: finding.entityId, day: finding.details.day },
          preview: "Front-desk task: work the waitlist for tomorrow's open slots.",
          task: {
            title: "Work the waitlist for tomorrow",
            detail: `${finding.details.open ?? "Several"} open slots with ${db.clinicians.find((c) => c.id === finding.entityId)?.name ?? "a clinician"} tomorrow. Call patients in waitlist order.`,
            assignedRole: "front_desk",
            priority: "normal",
            dueAt: new Date(ctx.now.getTime() + 4 * 60 * 60_000),
          },
        },
      ];
    }

    if (finding.kind === "repeat_no_show_risk") {
      return [
        {
          actionType: "staff_call",
          payload: { patientId: finding.patientId },
          preview: "Front-desk call to confirm the next visit. Never a penalty or a discharge.",
          task: {
            title: "Confirm a repeat no-show patient's next visit",
            detail: `${finding.summary} Call to confirm they can make it and offer transport or reminder help. Flag for support, never for discharge.`,
            assignedRole: "front_desk",
            priority: "low",
            dueAt: new Date(ctx.now.getTime() + 24 * 60 * 60_000),
          },
        },
      ];
    }

    return [];
  },

  async execute(ctx: AgentContext, approval: Approval): Promise<void> {
    const payload = approval.payload as {
      patientId: string;
      channel: "sms";
      templateKey: string;
      body: string;
      appointmentId?: string;
    };

    if (approval.action_type === "send_message") {
      const appointment = payload.appointmentId
        ? getDb().appointments.find((a) => a.id === payload.appointmentId)
        : undefined;
      if (appointment && ["cancelled", "no_show", "completed"].includes(appointment.status)) {
        writeAudit({
          actorType: "agent",
          actorId: "scheduler",
          action: "approval.execute_aborted",
          entityType: "approval",
          entityId: approval.id,
          after: { reason: "appointment no longer active" },
        });
        return;
      }
      // Idempotency: one send per patient/template/day, so re-running an agent
      // or double-clicking Approve never messages the patient twice.
      const today = ctx.now.toISOString().slice(0, 10);
      const duplicate = getDb().messages.some(
        (m) =>
          m.patient_id === payload.patientId &&
          m.template_key === payload.templateKey &&
          m.direction === "out" &&
          m.status !== "blocked" &&
          m.created_at.slice(0, 10) === today,
      );
      if (duplicate) return;

      await sendMessage({
        patientId: payload.patientId,
        channel: payload.channel,
        body: payload.body,
        templateKey: payload.templateKey,
        approvedTemplate: templateApproved(payload.templateKey),
        approvalId: approval.id,
        agentRunId: ctx.runId,
        at: ctx.now,
      });
    }

    if (approval.action_type === "staff_call") {
      // Task already created by the runner; nothing external happens.
    }
  },
};

export default scheduler;

/** Used by the dashboard's "mark no-show" action. */
export function markNoShow(appointmentId: string, actorId: string): void {
  updateAppointmentStatus(appointmentId, "no_show", {
    type: "user",
    id: actorId,
    now: clinicNow(),
  });
}
