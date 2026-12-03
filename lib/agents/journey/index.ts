import { getDb } from "@/lib/db/mock-store";
import { activeConsent, template as findTemplate } from "@/lib/db/repo";
import { renderTemplate } from "@/lib/messaging/guard";
import { sendExternalMessage, sendMessage } from "@/lib/messaging";
import { writeAudit } from "@/lib/audit";
import type { Agent, AgentContext, ActionInput, Finding, FindingInput } from "../types";
import type { Approval, MessageTemplate } from "@/lib/db/types";
import {
  DEFAULT_THRESHOLDS,
  findMissingReports,
  findMissedFollowUps,
  findStuckReferrals,
  findUnreviewedResults,
} from "./rules";

/**
 * Patient Journey Detective — the flagship agent.
 *
 * It follows appointment → visit → orders → result → review → follow-up and
 * raises the gaps. It never interprets a result: severity for a received result
 * comes from the lab's own flag through the clinician's routing_rules.
 */

function thresholds(settings: Record<string, unknown>): typeof DEFAULT_THRESHOLDS {
  const custom = settings.thresholds as Partial<typeof DEFAULT_THRESHOLDS> | undefined;
  return { ...DEFAULT_THRESHOLDS, ...custom };
}

function approved(template: MessageTemplate | undefined): boolean {
  return Boolean(template?.approved_at);
}

const journey: Agent = {
  key: "journey",
  name: "Patient Journey Detective",
  defaultSchedule: "0 * * * *",

  async detect(ctx: AgentContext): Promise<FindingInput[]> {
    const db = getDb();
    return [
      ...findMissingReports(db.orders, ctx.now, thresholds(ctx.settings)),
      ...findUnreviewedResults(db.orders, ctx.now, db.routing_rules),
      ...findStuckReferrals(db.orders, ctx.now),
      ...findMissedFollowUps(db.follow_ups, ctx.now),
    ];
  },

  async propose(ctx: AgentContext, finding: Finding): Promise<ActionInput[]> {
    const db = getDb();
    const patient = db.patients.find((p) => p.id === finding.patientId);

    if (finding.kind === "missing_report") {
      const order = db.orders.find((o) => o.id === finding.entityId);
      if (!order) return [];
      const template = findTemplate("referral_status_request");
      const body = renderTemplate(template?.body ?? "", {
        patient_reference: `NF-${order.id.slice(-6).toUpperCase()}`,
        sent_date: new Date(order.ordered_at).toLocaleDateString("en-US"),
        description: order.description,
      });
      return [
        {
          actionType: "send_status_request",
          payload: {
            to: order.receiving_contact,
            facility: order.receiving_facility,
            channel: "email",
            templateKey: "referral_status_request",
            subject: `Status request — ${order.description}`,
            body,
            orderId: order.id,
          },
          preview: `Email to ${order.receiving_facility} <${order.receiving_contact}>:\n${body}`,
        },
        {
          actionType: "staff_call",
          payload: { orderId: order.id },
          preview: "Front-desk task: call the facility for a status update.",
          task: {
            title: `Chase ${order.kind} report — ${patient ? `${patient.first_name} ${patient.last_name}` : "patient"}`,
            detail: `${order.description} was expected by ${new Date(order.expected_by).toLocaleDateString("en-US")}. Ask ${order.receiving_facility} for a status update (${order.receiving_contact}). Never read or interpret the result in a message.`,
            assignedRole: "front_desk",
            priority: finding.severity === "urgent" ? "urgent" : "normal",
            dueAt: new Date(ctx.now.getTime() + 24 * 60 * 60_000),
          },
        },
      ];
    }

    if (finding.kind === "result_unreviewed") {
      const order = db.orders.find((o) => o.id === finding.entityId);
      if (!order) return [];
      const clinician = db.clinicians.find((c) => c.id === order.ordering_clinician_id);
      return [
        {
          actionType: "staff_call",
          payload: { orderId: order.id, route_to: finding.details.route_to },
          preview: `Task for ${clinician?.name ?? "the ordering clinician"}: review the received result. No result content is shown to the agent.`,
          task: {
            title: `Review received ${order.kind} result — ${patient ? `${patient.first_name} ${patient.last_name}` : "patient"}`,
            detail: `Received ${order.result_received_at ? new Date(order.result_received_at).toLocaleDateString("en-US") : ""}. Lab flag: ${order.lab_flag ?? "none"}. Routed by rule to ${finding.details.route_to}. Open the EHR to review; this system never displays result text.`,
            assignedRole: "clinician",
            priority:
              finding.severity === "urgent"
                ? "urgent"
                : finding.severity === "high"
                  ? "high"
                  : "normal",
            dueAt: new Date(ctx.now.getTime() + (finding.severity === "urgent" ? 60 : 240) * 60_000),
          },
        },
      ];
    }

    if (finding.kind === "referral_stuck") {
      const order = db.orders.find((o) => o.id === finding.entityId);
      if (!order) return [];
      const template = findTemplate("referral_status_request");
      const body = renderTemplate(template?.body ?? "", {
        patient_reference: `NF-${order.id.slice(-6).toUpperCase()}`,
        sent_date: new Date(order.ordered_at).toLocaleDateString("en-US"),
        description: order.description,
      });
      return [
        {
          actionType: "send_status_request",
          payload: {
            to: order.receiving_contact,
            facility: order.receiving_facility,
            channel: "email",
            templateKey: "referral_status_request",
            subject: `Status request — referral sent ${new Date(order.ordered_at).toLocaleDateString("en-US")}`,
            body,
            orderId: order.id,
          },
          preview: `Email to ${order.receiving_facility} <${order.receiving_contact}>:\n${body}`,
        },
      ];
    }

    if (finding.kind === "follow_up_missed" && patient) {
      const template = findTemplate("followup_reminder", patient.preferred_language);
      const followUp = db.follow_ups.find((f) => f.id === finding.entityId);
      const visit = followUp?.visit_id ? db.visits.find((v) => v.id === followUp.visit_id) : undefined;
      const appointment = visit ? db.appointments.find((a) => a.id === visit.appointment_id) : undefined;
      const clinician = appointment
        ? db.clinicians.find((c) => c.id === appointment.clinician_id)
        : undefined;
      const body = renderTemplate(template?.body ?? "", {
        clinician: clinician?.name ?? "your care team",
        reason: String(finding.details.reason ?? "a follow-up"),
      });
      const auto = approved(template) && Boolean(activeConsent(patient.id, "sms"));
      return [
        {
          actionType: "send_message",
          payload: {
            patientId: patient.id,
            channel: "sms",
            templateKey: template?.key ?? "followup_reminder",
            body,
          },
          preview: `SMS to ${patient.phone}: ${body}`,
          auto,
        },
        {
          actionType: "staff_call",
          payload: { patientId: patient.id },
          preview: "Front-desk task: call the patient to schedule the overdue follow-up.",
          task: {
            title: `Schedule overdue follow-up — ${patient.first_name} ${patient.last_name}`,
            detail: `${finding.details.reason ?? "Follow-up"} was due ${String(finding.details.due_on ?? "")}. Call to book; do not describe clinical findings.`,
            assignedRole: "front_desk",
            priority: "normal",
            dueAt: new Date(ctx.now.getTime() + 24 * 60 * 60_000),
          },
        },
      ];
    }

    return [];
  },

  async execute(ctx: AgentContext, approval: Approval): Promise<void> {
    const payload = approval.payload as {
      patientId?: string;
      channel?: "sms" | "email";
      templateKey?: string;
      body?: string;
      subject?: string;
      to?: string;
      facility?: string;
      orderId?: string;
    };

    if (approval.action_type === "send_status_request" && payload.to) {
      await sendExternalMessage({
        to: payload.to,
        channel: "email",
        subject: payload.subject ?? "Status request",
        body: payload.body ?? "",
        templateKey: payload.templateKey ?? "referral_status_request",
        approvalId: approval.id,
        agentRunId: ctx.runId,
        at: ctx.now,
        facility: payload.facility,
      });
    }

    if (approval.action_type === "send_message" && payload.patientId && payload.channel) {
      const consent = activeConsent(payload.patientId, payload.channel);
      if (!consent) {
        writeAudit({
          actorType: "agent",
          actorId: "journey",
          action: "approval.execute_aborted",
          entityType: "approval",
          entityId: approval.id,
          after: { reason: "consent missing at execution time" },
        });
        return;
      }
      const repeat = getDb().messages.some(
        (m) =>
          m.patient_id === payload.patientId &&
          m.template_key === payload.templateKey &&
          m.created_at.slice(0, 10) === ctx.now.toISOString().slice(0, 10) &&
          m.status !== "blocked",
      );
      if (repeat) return;
      await sendMessage({
        patientId: payload.patientId,
        channel: payload.channel,
        body: payload.body ?? "",
        templateKey: payload.templateKey ?? "followup_reminder",
        approvedTemplate: approved(findTemplate(payload.templateKey ?? "")),
        approvalId: approval.id,
        agentRunId: ctx.runId,
        at: ctx.now,
      });
    }
  },
};

export default journey;
